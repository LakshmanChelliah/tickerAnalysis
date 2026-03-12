import Link from "next/link";

export function LandingHero() {
  return (
    <section className="glass-panel mx-auto w-full max-w-4xl p-8 sm:p-12">
      <p className="text-xs uppercase tracking-[0.3em] text-cyan-100/80">WhyTicker</p>
      <h1 className="mt-4 text-balance text-4xl font-semibold leading-tight text-white sm:text-6xl">
        Data-backed stock recommendations in seconds.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-white/75">
        WhyTicker combines real-time price action, RSI, fresh headlines, and earnings sentiment to produce a concise
        BUY, SELL, HOLD, or AVOID signal with confidence.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="glass-button-primary" href="/auth/signup">
          Sign up free
        </Link>
        <Link className="glass-button" href="/auth/signin">
          Log in
        </Link>
      </div>
    </section>
  );
}
