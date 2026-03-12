"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getAlphaVantageData } from "@/lib/av";
import { getEarningsSentiment, getTickerNews, getIndustryVoices, type SourceLink } from "@/lib/brave";
import { makeRecommendation } from "@/lib/recommendation";
import { autocorrectTicker } from "@/lib/ticker-autocorrect";
import type { TickerActionState } from "@/app/actions/ticker-state";

export async function runTickerAnalysis(
  _prevState: TickerActionState,
  formData: FormData,
): Promise<TickerActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Please sign in before using WhyTicker." };
  }

  const rawTicker = String(formData.get("ticker") ?? "").trim().toUpperCase();
  const corrected = autocorrectTicker(rawTicker);
  const ticker = corrected.ticker;
  if (!ticker || !/^[A-Z.\-]{1,10}$/.test(ticker)) {
    return { ok: false, message: "Please enter a valid ticker symbol." };
  }

  const debit = await prisma.user.updateMany({
    where: { id: session.user.id, tokenBalance: { gte: 1 } },
    data: { tokenBalance: { decrement: 1 } },
  });

  if (debit.count === 0) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { tokenBalance: true },
    });
    return {
      ok: false,
      message: "No credits remaining. Purchase more tokens to continue.",
      tokenBalance: user?.tokenBalance ?? 0,
    };
  }

  const [av, news, earnings, voices] = await Promise.allSettled([
    getAlphaVantageData(ticker),
    getTickerNews(ticker),
    getEarningsSentiment(ticker),
    getIndustryVoices(ticker),
  ]);

  const sourceLinks: SourceLink[] = [];
  const avData = av.status === "fulfilled" ? av.value : null;
  const newsData = news.status === "fulfilled" ? news.value : null;
  const earningsData = earnings.status === "fulfilled" ? earnings.value : null;
  const voicesData = voices.status === "fulfilled" ? voices.value : null;

  if (newsData?.links?.length) sourceLinks.push(...newsData.links);
  if (earningsData?.links?.length) sourceLinks.push(...earningsData.links);
  if (voicesData?.links?.length) sourceLinks.push(...voicesData.links);

  const totalFailures = [av, news, earnings, voices].filter((res) => res.status === "rejected").length;
  if (totalFailures >= 3) {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { tokenBalance: { increment: 1 } },
    });
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { tokenBalance: true },
    });
    return {
      ok: false,
      message: "External data providers timed out. Your token was refunded.",
      tokenBalance: user?.tokenBalance ?? 0,
    };
  }

  const recommendation = makeRecommendation({
    ticker,
    rsi: avData?.rsi ?? null,
    dailyChangePercent: avData?.dailyChangePercent ?? null,
    newsSentiment: newsData?.sentiment ?? null,
    earningsSentiment: earningsData?.sentiment ?? null,
    industrySentiment: voicesData?.sentiment ?? null,
    sourceCount: sourceLinks.length,
  });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { tokenBalance: true },
  });

  const fallbackNote = avData?.usedFallback ? " Market data fallback was used to improve coverage." : "";
  const correctedNote = corrected.corrected ? ` ${corrected.reason ?? ""}` : "";

  return {
    ok: true,
    message: `Recommendation generated for ${ticker}.${correctedNote}${fallbackNote}`.trim(),
    verb: recommendation.verb,
    confidence: recommendation.confidence,
    summary: recommendation.summary,
    sources: sourceLinks,
    tokenBalance: user?.tokenBalance ?? 0,
    ticker,
    correctedTicker: corrected.corrected ? ticker : undefined,
    autocorrectReason: corrected.corrected ? corrected.reason : undefined,
    marketDataProvider: avData?.provider,
    usedMarketDataFallback: avData?.usedFallback ?? false,
  };
}
