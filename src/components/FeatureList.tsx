const FEATURES = [
  "Current price, daily move, and RSI via Alpha Vantage",
  "Three relevant stock headlines from the last 24 hours",
  "Earnings-oriented sentiment from market coverage",
  "Confidence score and concise executive summary",
  "One credit per search, with secure Stripe token top-ups",
];

export function FeatureList() {
  return (
    <section className="mx-auto grid w-full max-w-4xl gap-3 sm:grid-cols-2">
      {FEATURES.map((feature) => (
        <div key={feature} className="glass-panel subtle-panel p-4 text-sm text-white/80">
          {feature}
        </div>
      ))}
    </section>
  );
}
