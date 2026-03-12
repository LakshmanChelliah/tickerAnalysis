import type { RecommendationVerb } from "@/lib/recommendation";
import type { SourceLink } from "@/lib/brave";

export type TickerActionState = {
  ok: boolean;
  message: string;
  verb?: RecommendationVerb;
  confidence?: number;
  summary?: string;
  sources?: SourceLink[];
  tokenBalance?: number;
  ticker?: string;
  correctedTicker?: string;
  autocorrectReason?: string;
  marketDataProvider?: "alpha-vantage" | "yahoo";
  usedMarketDataFallback?: boolean;
};

export const initialTickerState: TickerActionState = {
  ok: true,
  message: "",
};
