"use client";

import { useState, useTransition } from "react";

const PACKS = [
  { id: "10", label: "10 Tokens" },
  { id: "50", label: "50 Tokens" },
  { id: "100", label: "100 Tokens" },
];

type BuyTokensSectionProps = {
  variant?: "inline" | "page";
};

export function BuyTokensSection({ variant = "inline" }: BuyTokensSectionProps) {
  const [pack, setPack] = useState("10");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutPending, startCheckout] = useTransition();

  const startCheckoutSession = () => {
    setCheckoutError("");
    startCheckout(async () => {
      try {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pack }),
        });
        const data = (await res.json()) as { url?: string; message?: string };
        if (!res.ok || !data.url) {
          setCheckoutError(data.message ?? "Unable to start checkout.");
          return;
        }
        window.location.href = data.url;
      } catch {
        setCheckoutError("Unable to start checkout.");
      }
    });
  };

  const isPage = variant === "page";

  return (
    <section
      className={
        isPage
          ? "glass-panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"
          : "glass-panel flex flex-wrap items-center gap-3 p-5"
      }
    >
      <div className={isPage ? "space-y-2" : ""}>
        <h2 className="text-base font-semibold text-white">{isPage ? "Buy tokens" : "Buy tokens"}</h2>
        {isPage ? (
          <p className="text-sm text-white/70">
            Choose a token pack to top up your balance. Each token powers one data-backed ticker analysis.
          </p>
        ) : null}
      </div>
      <div
        className={
          isPage
            ? "flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end"
            : "flex flex-wrap items-center gap-3"
        }
      >
        <select
          id={isPage ? "pack-store" : "pack-inline"}
          className="glass-select min-w-[160px]"
          value={pack}
          onChange={(e) => setPack(e.target.value)}
          disabled={checkoutPending}
        >
          {PACKS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="glass-button-primary"
          onClick={startCheckoutSession}
          disabled={checkoutPending}
        >
          {checkoutPending ? "Opening..." : "Checkout"}
        </button>
      </div>
      {checkoutError ? <p className="text-sm text-rose-200">{checkoutError}</p> : null}
    </section>
  );
}

