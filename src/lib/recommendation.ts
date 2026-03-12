export type RecommendationVerb = "BUY" | "SELL" | "HOLD" | "AVOID";

export type SentimentSummary = {
  score: number;
  positive: number;
  negative: number;
  neutral: number;
};

export type RecommendationInput = {
  ticker: string;
  rsi: number | null;
  dailyChangePercent: number | null;
  newsSentiment: SentimentSummary | null;
  earningsSentiment: SentimentSummary | null;
  industrySentiment: SentimentSummary | null;
  sourceCount: number;
};

export type RecommendationOutput = {
  verb: RecommendationVerb;
  confidence: number;
  summary: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function makeRecommendation(input: RecommendationInput): RecommendationOutput {
  const sentimentComponents = [
    input.newsSentiment?.score,
    input.earningsSentiment?.score,
    input.industrySentiment?.score,
  ].filter((v): v is number => typeof v === "number");
  const hasSentiment = sentimentComponents.length > 0;
  const totalSentiment = hasSentiment
    ? sentimentComponents.reduce((sum, v) => sum + v, 0) / sentimentComponents.length
    : 0;

  let rsiSignal = 0;
  if (input.rsi !== null) {
    if (input.rsi < 25) rsiSignal = 1.2;
    else if (input.rsi < 35) rsiSignal = 0.65;
    else if (input.rsi > 75) rsiSignal = -1.2;
    else if (input.rsi > 65) rsiSignal = -0.65;
  }

  let momentumSignal = 0;
  if (input.dailyChangePercent !== null) {
    if (input.dailyChangePercent >= 3) momentumSignal = 0.9;
    else if (input.dailyChangePercent >= 1) momentumSignal = 0.45;
    else if (input.dailyChangePercent <= -3) momentumSignal = -0.9;
    else if (input.dailyChangePercent <= -1) momentumSignal = -0.45;
  }

  const sentimentSignal = hasSentiment ? totalSentiment * 1.1 : 0;

  const bullishVotes = [
    rsiSignal > 0,
    momentumSignal > 0,
    hasSentiment && totalSentiment > 0.2,
  ].filter(Boolean).length;
  const bearishVotes = [
    rsiSignal < 0,
    momentumSignal < 0,
    hasSentiment && totalSentiment < -0.2,
  ].filter(Boolean).length;
  const conflictPenalty = bullishVotes > 0 && bearishVotes > 0 ? 0.35 : 0;
  const agreementBoost = bullishVotes >= 2 ? 0.3 : bearishVotes >= 2 ? -0.3 : 0;

  const rawComposite = rsiSignal * 1.4 + momentumSignal + sentimentSignal * 1.2 + agreementBoost - conflictPenalty;
  const score = rawComposite * 20;
  const absScore = Math.abs(score);

  const availableSignals = [
    input.rsi !== null,
    input.dailyChangePercent !== null,
    hasSentiment,
  ].filter(Boolean).length;
  const dataCoverage = availableSignals / 3;

  let confidence = 34;
  confidence += dataCoverage * 18;
  confidence += Math.min(absScore * 0.9, 34);
  confidence += Math.min(input.sourceCount * 1.5, 10);
  if (bullishVotes > 0 && bearishVotes > 0) confidence -= 8;
  if (input.sourceCount < 2) confidence -= 6;
  confidence = clamp(Math.round(confidence), 20, 98);

  let verb: RecommendationVerb = "HOLD";
  if (dataCoverage < 0.67 && absScore < 35) {
    verb = "HOLD";
  } else if (score >= 26) {
    verb = "BUY";
  } else if (score <= -26) {
    verb = "SELL";
  } else if (score <= -16 && hasSentiment && totalSentiment < -0.45) {
    verb = "AVOID";
  }

  const rsiText =
    input.rsi === null
      ? "RSI data was unavailable"
      : `RSI is ${input.rsi.toFixed(1)} (${input.rsi > 70 ? "overbought" : input.rsi < 30 ? "oversold" : "neutral"})`;
  const priceText =
    input.dailyChangePercent === null
      ? "price momentum could not be confirmed"
      : `daily move is ${input.dailyChangePercent.toFixed(2)}%`;
  const sentimentLabel =
    !hasSentiment
      ? "news, earnings, and industry sentiment were limited"
      : totalSentiment > 0.2
        ? "sentiment skews positive"
        : totalSentiment < -0.2
          ? "sentiment skews negative"
          : "sentiment is mixed";
  const coverageText =
    dataCoverage < 0.67
      ? "Data coverage is limited, so confidence is capped."
      : bullishVotes > 0 && bearishVotes > 0
        ? "Signals are partially conflicting."
        : "Signals are aligned.";
  const rsiBias = input.rsi === null ? "unavailable" : rsiSignal > 0 ? "bullish" : rsiSignal < 0 ? "bearish" : "neutral";
  const momentumBias =
    input.dailyChangePercent === null
      ? "unavailable"
      : momentumSignal > 0
        ? "bullish"
        : momentumSignal < 0
          ? "bearish"
          : "neutral";
  const sentimentBias = !hasSentiment ? "unavailable" : sentimentSignal > 0.2 ? "bullish" : sentimentSignal < -0.2 ? "bearish" : "neutral";
  const confidenceDrivers = `confidence drivers: data coverage ${availableSignals}/3, source depth ${input.sourceCount}, and signal strength ${absScore.toFixed(1)}`;

  return {
    verb,
    confidence,
    summary:
      `${rsiText} and ${priceText} for ${input.ticker.toUpperCase()}. ${sentimentLabel}. ` +
      `Signal breakdown -> RSI: ${rsiBias}, momentum: ${momentumBias}, sentiment: ${sentimentBias} ` +
      `(composite sentiment ${totalSentiment.toFixed(2)} from ${sentimentComponents.length} sentiment feeds). ` +
      `${coverageText} With ${confidenceDrivers}, the model leans ${verb}.`,
  };
}
