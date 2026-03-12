"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";

export default function SignInPage() {
  const callbackUrl = "/app";
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    startTransition(async () => {
      const response = await signIn("credentials", {
        email,
        password,
        callbackUrl,
        redirect: false,
      });

      if (response?.error) {
        setError("Invalid email or password.");
        return;
      }

      window.location.href = response?.url ?? callbackUrl;
    });
  };

  return (
    <main className="mesh-bg flex min-h-screen items-center justify-center p-6">
      <section className="glass-panel w-full max-w-md space-y-6 p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold text-white">Sign in</h1>
          <p className="text-sm text-white/70">Access WhyTicker and spend credits on ticker analysis.</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <input className="glass-input w-full" type="email" name="email" placeholder="Email" required />
          <input
            className="glass-input w-full"
            type="password"
            name="password"
            placeholder="Password"
            required
            minLength={8}
          />
          <button className="glass-button-primary w-full" type="submit" disabled={isPending}>
            {isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>
        {error ? <p className="text-center text-sm text-rose-200">{error}</p> : null}
        <p className="text-center text-sm text-white/70">
          No account yet?{" "}
          <Link href="/auth/signup" className="text-cyan-200 hover:text-cyan-100">
            Create one
          </Link>
        </p>
      </section>
    </main>
  );
}
