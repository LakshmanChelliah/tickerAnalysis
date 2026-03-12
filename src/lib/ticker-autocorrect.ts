export type TickerDirectoryEntry = {
  symbol: string;
  name: string;
};

const TICKER_DIRECTORY: TickerDirectoryEntry[] = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "MSFT", name: "Microsoft Corporation" },
  { symbol: "NVDA", name: "NVIDIA Corporation" },
  { symbol: "AMZN", name: "Amazon.com, Inc." },
  { symbol: "GOOGL", name: "Alphabet Inc. Class A" },
  { symbol: "GOOG", name: "Alphabet Inc. Class C" },
  { symbol: "META", name: "Meta Platforms, Inc." },
  { symbol: "TSLA", name: "Tesla, Inc." },
  { symbol: "BRK.B", name: "Berkshire Hathaway Inc. Class B" },
  { symbol: "JPM", name: "JPMorgan Chase & Co." },
  { symbol: "V", name: "Visa Inc." },
  { symbol: "MA", name: "Mastercard Incorporated" },
  { symbol: "UNH", name: "UnitedHealth Group Incorporated" },
  { symbol: "XOM", name: "Exxon Mobil Corporation" },
  { symbol: "LLY", name: "Eli Lilly and Company" },
  { symbol: "JNJ", name: "Johnson & Johnson" },
  { symbol: "WMT", name: "Walmart Inc." },
  { symbol: "PG", name: "The Procter & Gamble Company" },
  { symbol: "AVGO", name: "Broadcom Inc." },
  { symbol: "ORCL", name: "Oracle Corporation" },
  { symbol: "COST", name: "Costco Wholesale Corporation" },
  { symbol: "HD", name: "The Home Depot, Inc." },
  { symbol: "ABBV", name: "AbbVie Inc." },
  { symbol: "BAC", name: "Bank of America Corporation" },
  { symbol: "KO", name: "The Coca-Cola Company" },
  { symbol: "PEP", name: "PepsiCo, Inc." },
  { symbol: "ADBE", name: "Adobe Inc." },
  { symbol: "CRM", name: "Salesforce, Inc." },
  { symbol: "NFLX", name: "Netflix, Inc." },
  { symbol: "AMD", name: "Advanced Micro Devices, Inc." },
  { symbol: "INTC", name: "Intel Corporation" },
  { symbol: "CSCO", name: "Cisco Systems, Inc." },
  { symbol: "QCOM", name: "QUALCOMM Incorporated" },
  { symbol: "TXN", name: "Texas Instruments Incorporated" },
  { symbol: "AMAT", name: "Applied Materials, Inc." },
  { symbol: "MU", name: "Micron Technology, Inc." },
  { symbol: "PYPL", name: "PayPal Holdings, Inc." },
  { symbol: "SHOP", name: "Shopify Inc." },
  { symbol: "UBER", name: "Uber Technologies, Inc." },
  { symbol: "LYFT", name: "Lyft, Inc." },
  { symbol: "SNOW", name: "Snowflake Inc." },
  { symbol: "PLTR", name: "Palantir Technologies Inc." },
  { symbol: "PANW", name: "Palo Alto Networks, Inc." },
  { symbol: "CRWD", name: "CrowdStrike Holdings, Inc." },
  { symbol: "ZS", name: "Zscaler, Inc." },
  { symbol: "NET", name: "Cloudflare, Inc." },
  { symbol: "DDOG", name: "Datadog, Inc." },
  { symbol: "NOW", name: "ServiceNow, Inc." },
  { symbol: "WDAY", name: "Workday, Inc." },
  { symbol: "INTU", name: "Intuit Inc." },
  { symbol: "ISRG", name: "Intuitive Surgical, Inc." },
  { symbol: "LRCX", name: "Lam Research Corporation" },
  { symbol: "KLAC", name: "KLA Corporation" },
  { symbol: "MRVL", name: "Marvell Technology, Inc." },
  { symbol: "ASML", name: "ASML Holding N.V." },
  { symbol: "TMUS", name: "T-Mobile US, Inc." },
  { symbol: "T", name: "AT&T Inc." },
  { symbol: "VZ", name: "Verizon Communications Inc." },
  { symbol: "CMCSA", name: "Comcast Corporation" },
  { symbol: "DIS", name: "The Walt Disney Company" },
  { symbol: "NKE", name: "NIKE, Inc." },
  { symbol: "MCD", name: "McDonald's Corporation" },
  { symbol: "SBUX", name: "Starbucks Corporation" },
  { symbol: "PFE", name: "Pfizer Inc." },
  { symbol: "MRK", name: "Merck & Co., Inc." },
  { symbol: "BMY", name: "Bristol-Myers Squibb Company" },
  { symbol: "AMGN", name: "Amgen Inc." },
  { symbol: "GILD", name: "Gilead Sciences, Inc." },
  { symbol: "CVX", name: "Chevron Corporation" },
  { symbol: "SLB", name: "Schlumberger Limited" },
  { symbol: "COP", name: "ConocoPhillips" },
  { symbol: "EOG", name: "EOG Resources, Inc." },
  { symbol: "MPC", name: "Marathon Petroleum Corporation" },
  { symbol: "PSX", name: "Phillips 66" },
  { symbol: "GE", name: "GE Aerospace" },
  { symbol: "BA", name: "The Boeing Company" },
  { symbol: "CAT", name: "Caterpillar Inc." },
  { symbol: "DE", name: "Deere & Company" },
  { symbol: "HON", name: "Honeywell International Inc." },
  { symbol: "RTX", name: "RTX Corporation" },
  { symbol: "LMT", name: "Lockheed Martin Corporation" },
  { symbol: "NOC", name: "Northrop Grumman Corporation" },
  { symbol: "SPGI", name: "S&P Global Inc." },
  { symbol: "MS", name: "Morgan Stanley" },
  { symbol: "GS", name: "The Goldman Sachs Group, Inc." },
  { symbol: "BLK", name: "BlackRock, Inc." },
  { symbol: "C", name: "Citigroup Inc." },
  { symbol: "WFC", name: "Wells Fargo & Company" },
  { symbol: "SCHW", name: "The Charles Schwab Corporation" },
  { symbol: "AXP", name: "American Express Company" },
  { symbol: "BKNG", name: "Booking Holdings Inc." },
  { symbol: "ABNB", name: "Airbnb, Inc." },
  { symbol: "RCL", name: "Royal Caribbean Cruises Ltd." },
  { symbol: "CCL", name: "Carnival Corporation & plc" },
  { symbol: "DAL", name: "Delta Air Lines, Inc." },
  { symbol: "AAL", name: "American Airlines Group Inc." },
  { symbol: "UAL", name: "United Airlines Holdings, Inc." },
  { symbol: "F", name: "Ford Motor Company" },
  { symbol: "GM", name: "General Motors Company" },
  { symbol: "RIVN", name: "Rivian Automotive, Inc." },
  { symbol: "LCID", name: "Lucid Group, Inc." },
  { symbol: "SOFI", name: "SoFi Technologies, Inc." },
  { symbol: "HOOD", name: "Robinhood Markets, Inc." },
  { symbol: "COIN", name: "Coinbase Global, Inc." },
  { symbol: "MSTR", name: "MicroStrategy Incorporated" },
  { symbol: "RIOT", name: "Riot Platforms, Inc." },
  { symbol: "MARA", name: "MARA Holdings, Inc." },
  { symbol: "SMCI", name: "Super Micro Computer, Inc." },
  { symbol: "ARM", name: "Arm Holdings plc" },
  { symbol: "ANET", name: "Arista Networks, Inc." },
  { symbol: "VRT", name: "Vertiv Holdings Co" },
  { symbol: "ADI", name: "Analog Devices, Inc." },
  { symbol: "NXPI", name: "NXP Semiconductors N.V." },
  { symbol: "ON", name: "ON Semiconductor Corporation" },
  { symbol: "TSM", name: "Taiwan Semiconductor Manufacturing Company Limited" },
  { symbol: "BABA", name: "Alibaba Group Holding Limited" },
  { symbol: "PDD", name: "PDD Holdings Inc." },
  { symbol: "JD", name: "JD.com, Inc." },
  { symbol: "BIDU", name: "Baidu, Inc." },
  { symbol: "NIO", name: "NIO Inc." },
  { symbol: "XPEV", name: "XPeng Inc." },
  { symbol: "LI", name: "Li Auto Inc." },
  { symbol: "SQ", name: "Block, Inc." },
  { symbol: "DOCU", name: "DocuSign, Inc." },
  { symbol: "OKTA", name: "Okta, Inc." },
  { symbol: "ROKU", name: "Roku, Inc." },
  { symbol: "ENPH", name: "Enphase Energy, Inc." },
  { symbol: "SEDG", name: "SolarEdge Technologies, Inc." },
  { symbol: "FSLR", name: "First Solar, Inc." },
  { symbol: "NEE", name: "NextEra Energy, Inc." },
  { symbol: "DUK", name: "Duke Energy Corporation" },
  { symbol: "D", name: "Dominion Energy, Inc." },
  { symbol: "TGT", name: "Target Corporation" },
  { symbol: "LOW", name: "Lowe's Companies, Inc." },
  { symbol: "CVS", name: "CVS Health Corporation" },
  { symbol: "WBA", name: "Walgreens Boots Alliance, Inc." },
  { symbol: "MDT", name: "Medtronic plc" },
  { symbol: "SYK", name: "Stryker Corporation" },
  { symbol: "VRTX", name: "Vertex Pharmaceuticals Incorporated" },
];

const MAX_EDIT_DISTANCE = 2;

function normalizeTickerValue(input: string) {
  return input.toUpperCase().replace(/\s+/g, "").trim();
}

function editDistance(left: string, right: string): number {
  if (left === right) return 0;
  if (!left.length) return right.length;
  if (!right.length) return left.length;

  const matrix = Array.from({ length: left.length + 1 }, () =>
    Array<number>(right.length + 1).fill(0),
  );
  for (let i = 0; i <= left.length; i += 1) matrix[i][0] = i;
  for (let j = 0; j <= right.length; j += 1) matrix[0][j] = j;

  for (let i = 1; i <= left.length; i += 1) {
    for (let j = 1; j <= right.length; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }
  return matrix[left.length][right.length];
}

export function getTickerDirectory(): TickerDirectoryEntry[] {
  return TICKER_DIRECTORY;
}

export function suggestTickers(input: string, limit = 8): TickerDirectoryEntry[] {
  const query = normalizeTickerValue(input);
  if (!query) return TICKER_DIRECTORY.slice(0, limit);

  const ranked = TICKER_DIRECTORY.map((entry) => {
    const symbol = entry.symbol;
    const nameLower = entry.name.toLowerCase();
    const queryLower = query.toLowerCase();

    let rank = 999;
    if (symbol === query) rank = 0;
    else if (symbol.startsWith(query)) rank = 1;
    else if (nameLower.startsWith(queryLower)) rank = 2;
    else if (symbol.includes(query)) rank = 3;
    else if (nameLower.includes(queryLower)) rank = 4;
    else {
      const distance = editDistance(symbol, query);
      if (distance <= MAX_EDIT_DISTANCE) {
        rank = 5 + distance;
      }
    }

    return { entry, rank };
  })
    .filter((item) => item.rank < 999)
    .sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.entry.symbol.localeCompare(b.entry.symbol);
    })
    .slice(0, limit)
    .map((item) => item.entry);

  return ranked;
}

export function autocorrectTicker(input: string): {
  ticker: string;
  corrected: boolean;
  reason?: string;
} {
  const normalized = normalizeTickerValue(input);
  if (!normalized) return { ticker: normalized, corrected: false };

  const exact = TICKER_DIRECTORY.find((entry) => entry.symbol === normalized);
  if (exact) {
    return { ticker: exact.symbol, corrected: false };
  }

  const suggestions = suggestTickers(normalized, 1);
  if (!suggestions.length) return { ticker: normalized, corrected: false };

  return {
    ticker: suggestions[0].symbol,
    corrected: true,
    reason: `Auto-corrected "${normalized}" to "${suggestions[0].symbol}".`,
  };
}
