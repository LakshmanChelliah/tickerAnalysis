const AV_BASE_URL = "https://www.alphavantage.co/query";
const YAHOO_CHART_BASE_URL = "https://query1.finance.yahoo.com/v8/finance/chart";
const REQUEST_TIMEOUT_MS = 10_000;
const CACHE_TTL_MS = 60_000;

export type AlphaVantageData = {
  price: number | null;
  dailyChangePercent: number | null;
  rsi: number | null;
  sourceUrl: string;
  provider: "alpha-vantage" | "yahoo";
  usedFallback: boolean;
};

type CacheEntry = {
  value: AlphaVantageData;
  expiresAt: number;
};

const marketDataCache = new Map<string, CacheEntry>();
const marketDataMetrics = {
  requests: 0,
  fallbackHits: 0,
  missingRsi: 0,
  missingMomentum: 0,
};

function getApiKey() {
  const key = process.env.ALPHA_VANTAGE_API_KEY;
  if (!key) {
    throw new Error("ALPHA_VANTAGE_API_KEY is missing");
  }
  return key;
}

function parseNumber(raw: unknown): number | null {
  if (typeof raw !== "string" && typeof raw !== "number") return null;
  const normalized = String(raw).replace("%", "").trim();
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithRetry(url: string, retries = 1): Promise<unknown> {
  let attempt = 0;
  while (true) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }
      return res.json();
    } catch (error) {
      if (attempt >= retries) {
        throw error;
      }
      attempt += 1;
      await sleep(250 * attempt);
    }
  }
}

function guardAlphaPayload(payload: unknown) {
  if (!payload || typeof payload !== "object") return;
  const data = payload as Record<string, unknown>;
  if (typeof data.Note === "string") {
    throw new Error(`Alpha Vantage rate limited: ${data.Note}`);
  }
  if (typeof data.Information === "string") {
    throw new Error(`Alpha Vantage information response: ${data.Information}`);
  }
  if (typeof data["Error Message"] === "string") {
    throw new Error(`Alpha Vantage error: ${data["Error Message"]}`);
  }
}

function computeRsi(closes: number[], period = 14): number | null {
  if (closes.length <= period) return null;
  const deltas: number[] = [];
  for (let i = 1; i < closes.length; i += 1) {
    deltas.push(closes[i] - closes[i - 1]);
  }
  const window = deltas.slice(-period);
  const gains = window.filter((d) => d > 0).reduce((sum, d) => sum + d, 0);
  const losses = window.filter((d) => d < 0).reduce((sum, d) => sum + Math.abs(d), 0);
  if (losses === 0) return 100;
  const rs = gains / losses;
  const rsi = 100 - 100 / (1 + rs);
  return Number.isFinite(rsi) ? rsi : null;
}

async function fetchFromAlphaVantage(symbol: string): Promise<AlphaVantageData> {
  const apiKey = getApiKey();
  const quoteUrl =
    `${AV_BASE_URL}?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(apiKey)}`;
  const rsiUrl =
    `${AV_BASE_URL}?function=RSI&symbol=${encodeURIComponent(symbol)}&interval=daily&time_period=14&series_type=close&apikey=${encodeURIComponent(apiKey)}`;

  const [quotePayload, rsiPayload] = await Promise.all([
    fetchJsonWithRetry(quoteUrl, 1),
    fetchJsonWithRetry(rsiUrl, 1),
  ]);
  guardAlphaPayload(quotePayload);
  guardAlphaPayload(rsiPayload);

  const quote = (quotePayload as Record<string, unknown>)["Global Quote"] as Record<string, unknown> | undefined;
  const rsiSeries = (rsiPayload as Record<string, unknown>)[
    "Technical Analysis: RSI"
  ] as Record<string, { RSI?: string }> | undefined;
  const latestRsiKey = rsiSeries ? Object.keys(rsiSeries)[0] : null;

  return {
    price: parseNumber(quote?.["05. price"]),
    dailyChangePercent: parseNumber(quote?.["10. change percent"]),
    rsi: latestRsiKey ? parseNumber(rsiSeries?.[latestRsiKey]?.RSI) : null,
    sourceUrl: "https://www.alphavantage.co/documentation/",
    provider: "alpha-vantage",
    usedFallback: false,
  };
}

async function fetchFromYahoo(symbol: string): Promise<AlphaVantageData> {
  const url = `${YAHOO_CHART_BASE_URL}/${encodeURIComponent(symbol)}?interval=1d&range=3mo`;
  const payload = (await fetchJsonWithRetry(url, 1)) as {
    chart?: {
      result?: Array<{
        indicators?: {
          quote?: Array<{ close?: Array<number | null> }>;
        };
      }>;
    };
  };

  const closesRaw = payload.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? [];
  const closes = closesRaw.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  const last = closes.at(-1) ?? null;
  const prev = closes.at(-2) ?? null;

  let dailyChangePercent: number | null = null;
  if (last !== null && prev !== null && prev !== 0) {
    dailyChangePercent = ((last - prev) / prev) * 100;
  }

  return {
    price: last,
    dailyChangePercent,
    rsi: computeRsi(closes, 14),
    sourceUrl: "https://finance.yahoo.com/",
    provider: "yahoo",
    usedFallback: true,
  };
}

function mergeWithFallback(primary: AlphaVantageData, fallback: AlphaVantageData): AlphaVantageData {
  const merged: AlphaVantageData = {
    price: primary.price ?? fallback.price,
    dailyChangePercent: primary.dailyChangePercent ?? fallback.dailyChangePercent,
    rsi: primary.rsi ?? fallback.rsi,
    sourceUrl: primary.sourceUrl,
    provider: primary.provider,
    usedFallback:
      primary.usedFallback ||
      primary.price === null ||
      primary.dailyChangePercent === null ||
      primary.rsi === null,
  };

  if (merged.provider === "alpha-vantage" && merged.usedFallback) {
    merged.sourceUrl = `${primary.sourceUrl} + ${fallback.sourceUrl}`;
  }
  return merged;
}

export async function getAlphaVantageData(ticker: string): Promise<AlphaVantageData> {
  const symbol = ticker.toUpperCase().trim();
  const cached = marketDataCache.get(symbol);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  let value: AlphaVantageData;
  marketDataMetrics.requests += 1;
  try {
    const alphaData = await fetchFromAlphaVantage(symbol);
    if (alphaData.price !== null && alphaData.dailyChangePercent !== null && alphaData.rsi !== null) {
      value = alphaData;
    } else {
      const yahooData = await fetchFromYahoo(symbol);
      value = mergeWithFallback(alphaData, yahooData);
    }
  } catch {
    value = await fetchFromYahoo(symbol);
  }

  marketDataCache.set(symbol, {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  if (value.usedFallback) {
    marketDataMetrics.fallbackHits += 1;
  }
  if (value.rsi === null) marketDataMetrics.missingRsi += 1;
  if (value.dailyChangePercent === null) marketDataMetrics.missingMomentum += 1;
  if (value.usedFallback && marketDataMetrics.requests % 10 === 0) {
    console.info("[market-data] fallback usage snapshot", marketDataMetrics);
  }
  return value;
}
