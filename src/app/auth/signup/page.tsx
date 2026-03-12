"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";

export default function SignUpPage() {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    startTransition(async () => {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setError(data.message ?? "Unable to create account.");
        return;
      }

      const signInResult = await signIn("credentials", {
        email: payload.email,
        password: payload.password,
        callbackUrl: "/app",
        redirect: false,
      });

      if (signInResult?.error) {
        setError(
          "Account created, but sign-in failed. Please sign in with your email and password.",
        );
        return;
      }

      if (signInResult?.url) {
        window.location.href = signInResult.url;
      } else {
        window.location.href = "/app";
      }
    });
  };

  return (
    <main className="mesh-bg flex min-h-screen items-center justify-center p-6">
      <section className="glass-panel w-full max-w-md space-y-6 p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold text-white">Create account</h1>
          <p className="text-sm text-white/70">
            New accounts start with 5 free tokens. One token powers one ticker recommendation.
          </p>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <input className="glass-input w-full" type="text" name="name" placeholder="Name" required minLength={2} />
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
            {isPending ? "Creating..." : "Create account"}
          </button>
        </form>
        {error ? <p className="text-center text-sm text-rose-200">{error}</p> : null}
        <p className="text-center text-sm text-white/70">
          Already have an account?{" "}
          <Link href="/auth/signin" className="text-cyan-200 hover:text-cyan-100">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
