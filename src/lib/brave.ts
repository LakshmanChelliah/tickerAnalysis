export type SourceLink = {
  title: string;
  url: string;
  source: string;
};

export type SentimentResult = {
  score: number;
  positive: number;
  negative: number;
  neutral: number;
};

type BraveNewsItem = {
  title?: string;
  url?: string;
  description?: string;
  age?: string;
  page_age?: string;
  profile?: {
    name?: string;
  };
};

const POSITIVE_WORDS = [
  "beat",
  "upgrade",
  "growth",
  "surge",
  "outperform",
  "strong",
  "profit",
  "bullish",
  "raises guidance",
  "record revenue",
  "buy rating",
];
const NEGATIVE_WORDS = [
  "miss",
  "downgrade",
  "drop",
  "weak",
  "loss",
  "lawsuit",
  "bearish",
  "warning",
  "cuts guidance",
  "sell rating",
  "regulatory probe",
];

function getApiKey() {
  const key = process.env.BRAVE_API_KEY;
  if (!key) {
    throw new Error("BRAVE_API_KEY is missing");
  }
  return key;
}

function scoreText(text: string): number {
  const lower = text.toLowerCase();
  const positive = POSITIVE_WORDS.filter((word) => lower.includes(word)).length;
  const negative = NEGATIVE_WORDS.filter((word) => lower.includes(word)).length;

  if (positive === negative) return 0;
  return positive > negative ? 1 : -1;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function normalizeTitle(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function getHost(url: string | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function getSourceWeight(host: string): number {
  if (!host) return 1;
  if (host.includes("reuters") || host.includes("bloomberg") || host.includes("wsj")) return 1.35;
  if (host.includes("marketwatch") || host.includes("barrons") || host.includes("seekingalpha")) return 1.2;
  if (host.includes("fool") || host.includes("investopedia")) return 1.05;
  return 1;
}

function parseRelativeAgeToHours(value: string): number | null {
  const lower = value.trim().toLowerCase();
  const match = lower.match(/(\d+)\s*(minute|minutes|hour|hours|day|days|week|weeks)/);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return null;
  const unit = match[2];
  if (unit.startsWith("minute")) return amount / 60;
  if (unit.startsWith("hour")) return amount;
  if (unit.startsWith("day")) return amount * 24;
  return amount * 24 * 7;
}

function getRecencyWeight(item: BraveNewsItem): number {
  const relative = parseRelativeAgeToHours(item.age ?? "");
  if (relative !== null) {
    if (relative <= 12) return 1.2;
    if (relative <= 36) return 1.1;
    if (relative <= 72) return 1;
    return 0.9;
  }

  const absolute = item.page_age ? Date.parse(item.page_age) : Number.NaN;
  if (!Number.isFinite(absolute)) return 1;
  const diffHours = (Date.now() - absolute) / (1000 * 60 * 60);
  if (diffHours <= 12) return 1.2;
  if (diffHours <= 36) return 1.1;
  if (diffHours <= 72) return 1;
  return 0.9;
}

function dedupeItems(items: BraveNewsItem[]): BraveNewsItem[] {
  const seen = new Set<string>();
  const deduped: BraveNewsItem[] = [];
  for (const item of items) {
    const key = normalizeTitle(item.title ?? "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }
  return deduped;
}

function summarizeSentiment(items: BraveNewsItem[]): SentimentResult {
  const deduped = dedupeItems(items);
  let positive = 0;
  let negative = 0;
  let neutral = 0;
  let weightedScore = 0;
  let totalWeight = 0;

  for (const item of deduped) {
    const score = scoreText(`${item.title ?? ""} ${item.description ?? ""}`);
    const weight = getSourceWeight(getHost(item.url)) * getRecencyWeight(item);
    weightedScore += score * weight;
    totalWeight += weight;
    if (score > 0) positive += 1;
    else if (score < 0) negative += 1;
    else neutral += 1;
  }

  const normalizedScore = totalWeight > 0 ? weightedScore / totalWeight : 0;
  return {
    score: clamp(normalizedScore, -1, 1),
    positive,
    negative,
    neutral,
  };
}

async function fetchBraveNews(query: string, count: number) {
  const apiKey = getApiKey();
  const url =
    `https://api.search.brave.com/res/v1/news/search?q=${encodeURIComponent(query)}&count=${count}&freshness=pd`;
  const res = await fetch(url, {
    headers: {
      "X-Subscription-Token": apiKey,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Brave news request failed: ${res.status}`);
  }

  const data = await res.json();
  return (data?.results ?? []) as BraveNewsItem[];
}

async function fetchBraveWeb(query: string, count: number) {
  const apiKey = getApiKey();
  const url =
    `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=${count}`;
  const res = await fetch(url, {
    headers: {
      "X-Subscription-Token": apiKey,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Brave web request failed: ${res.status}`);
  }

  const data = await res.json();
  return (data?.results ?? []) as BraveNewsItem[];
}

function filterByTicker(ticker: string, items: BraveNewsItem[]): BraveNewsItem[] {
  const sym = ticker.toLowerCase();
  return items.filter((item) => {
    const text = `${item.title ?? ""} ${item.description ?? ""}`.toLowerCase();
    return text.includes(sym);
  });
}

export async function getTickerNews(ticker: string): Promise<{
  links: SourceLink[];
  sentiment: SentimentResult;
}> {
  const results = await fetchBraveNews(`${ticker} stock`, 6);
  const tickerFiltered = filterByTicker(ticker, results);
  const used = dedupeItems(tickerFiltered.length > 0 ? tickerFiltered : results);

  return {
    links: used
      .filter((item) => item.title && item.url)
      .slice(0, 3)
      .map((item) => ({
        title: item.title as string,
        url: item.url as string,
        source: "Brave News",
      })),
    sentiment: summarizeSentiment(used),
  };
}

export async function getEarningsSentiment(ticker: string): Promise<{
  links: SourceLink[];
  sentiment: SentimentResult;
}> {
  const results = await fetchBraveNews(`${ticker} earnings`, 6);
  const tickerFiltered = filterByTicker(ticker, results);
  const used = dedupeItems(tickerFiltered.length > 0 ? tickerFiltered : results);

  return {
    links: used
      .filter((item) => item.title && item.url)
      .slice(0, 3)
      .map((item) => ({
        title: item.title as string,
        url: item.url as string,
        source: "Earnings News",
      })),
    sentiment: summarizeSentiment(used),
  };
}

export async function getIndustryVoices(ticker: string): Promise<{
  links: SourceLink[];
  sentiment: SentimentResult;
}> {
  const sites = [
    "seekingalpha.com",
    "fool.com",
    "barrons.com",
    "marketwatch.com",
    "investopedia.com",
  ];
  const query = `${ticker} stock analyst OR upgrade OR downgrade OR \"price target\" site:(${sites.join(
    " OR ",
  )})`;
  const results = dedupeItems(await fetchBraveWeb(query, 6));
  const sentiment = summarizeSentiment(results);

  return {
    links: results
      .filter((item) => item.title && item.url)
      .slice(0, 3)
      .map((item) => ({
        title: item.title as string,
        url: item.url as string,
        source: "Industry View",
      })),
    sentiment,
  };
}
