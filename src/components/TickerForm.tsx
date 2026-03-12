"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import { runTickerAnalysis } from "@/app/actions/ticker";
import { initialTickerState, type TickerActionState } from "@/app/actions/ticker-state";
import { ResultCard } from "@/components/ResultCard";
import { TokenBalance } from "@/components/TokenBalance";
import { BuyTokensSection } from "@/components/BuyTokensSection";
import { suggestTickers } from "@/lib/ticker-autocorrect";

type TickerFormProps = {
  name: string | null | undefined;
  email: string | null | undefined;
  initialBalance: number;
};

export function TickerForm({ name, email, initialBalance }: TickerFormProps) {
  const [state, formAction, isPending] = useActionState<TickerActionState, FormData>(
    runTickerAnalysis,
    initialTickerState,
  );
  const [ticker, setTicker] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const effectiveBalance = useMemo(() => state.tokenBalance ?? initialBalance, [initialBalance, state.tokenBalance]);
  const suggestions = useMemo(() => suggestTickers(ticker, 10), [ticker]);

  const applySuggestion = (value: string) => {
    setTicker(value);
    setShowSuggestions(false);
    setHighlightedIndex(0);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header className="glass-panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.24em] text-white/70">Signed in as</p>
          <p className="text-lg font-medium text-white">{name || email || "WhyTicker User"}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/app/tokens" className="glass-button">
            Buy tokens
          </Link>
          <button className="glass-button" onClick={() => signOut({ callbackUrl: "/" })} type="button">
            Sign out
          </button>
        </div>
      </header>

      <section className="glass-panel space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-white">WhyTicker</h2>
            <p className="text-sm text-white/70">
              Each search consumes one token and produces a data-backed recommendation.
            </p>
          </div>
          <TokenBalance balance={effectiveBalance} />
        </div>
        <form action={formAction} className="flex flex-col gap-3 sm:flex-row">
          <div className="ticker-input-wrap">
            <input
              className="glass-input flex-1"
              name="ticker"
              placeholder="Enter ticker (e.g. AAPL)"
              value={ticker}
              onChange={(event) => {
                setTicker(event.target.value.toUpperCase());
                setShowSuggestions(true);
                setHighlightedIndex(0);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 80)}
              onKeyDown={(event) => {
                if (!showSuggestions || suggestions.length === 0) return;
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
                } else if (event.key === "Enter") {
                  if (showSuggestions && suggestions[highlightedIndex]) {
                    event.preventDefault();
                    applySuggestion(suggestions[highlightedIndex].symbol);
                  }
                } else if (event.key === "Escape") {
                  setShowSuggestions(false);
                }
              }}
              autoComplete="off"
              disabled={isPending || effectiveBalance <= 0}
              required
              maxLength={10}
              aria-autocomplete="list"
            />
            {showSuggestions && suggestions.length > 0 ? (
              <ul className="ticker-suggestions" role="listbox">
                {suggestions.map((suggestion, idx) => (
                  <li key={suggestion.symbol}>
                    <button
                      type="button"
                      className={`ticker-suggestion-item ${idx === highlightedIndex ? "is-active" : ""}`}
                      onMouseDown={() => applySuggestion(suggestion.symbol)}
                    >
                      <span>{suggestion.symbol}</span>
                      <span className="ticker-suggestion-name">{suggestion.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={isPending || effectiveBalance <= 0}
            className="glass-button-primary min-w-36"
          >
            {isPending ? "Analyzing..." : "Analyze"}
          </button>
        </form>
        {state.autocorrectReason ? (
          <p className="text-xs text-cyan-100/85">{state.autocorrectReason}</p>
        ) : null}
        {state.usedMarketDataFallback ? (
          <p className="text-xs text-white/70">
            Live market data used fallback provider ({state.marketDataProvider ?? "mixed"}).
          </p>
        ) : null}
        {effectiveBalance <= 0 ? (
          <p className="text-sm text-amber-200">No tokens remaining. Purchase a token pack to continue.</p>
        ) : null}
      </section>

      {effectiveBalance <= 0 ? <BuyTokensSection variant="inline" /> : null}

      <ResultCard state={state} />
    </div>
  );
}
