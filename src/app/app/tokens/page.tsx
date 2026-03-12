import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BuyTokensSection } from "@/components/BuyTokensSection";

export default async function TokensPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  return (
    <main className="mesh-bg min-h-screen p-6 sm:p-10">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Token store</h1>
        <p className="text-sm text-white/70">
          Choose a token pack to top up your balance. Tokens can be used to generate WhyTicker recommendations.
        </p>
        <BuyTokensSection variant="page" />
      </div>
    </main>
  );
}

