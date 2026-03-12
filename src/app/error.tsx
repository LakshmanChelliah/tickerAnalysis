"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mesh-bg flex min-h-screen items-center justify-center p-6">
      <section className="glass-panel w-full max-w-lg space-y-4 p-8 text-center">
        <h2 className="text-2xl font-semibold text-white">Something went wrong</h2>
        <p className="text-sm text-white/70">{error.message || "Unexpected application error."}</p>
        <button className="glass-button-primary mx-auto" type="button" onClick={() => reset()}>
          Try again
        </button>
      </section>
    </main>
  );
}
