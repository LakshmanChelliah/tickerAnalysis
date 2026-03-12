import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TickerForm } from "@/components/TickerForm";
import { reconcileCheckoutSession } from "@/lib/checkout-reconcile";

type AppPageProps = {
  searchParams?: Promise<{ checkout?: string; session_id?: string }>;
};

export default async function AppPage({ searchParams }: AppPageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const params = searchParams ? await searchParams : undefined;
  const checkoutStatus = params?.checkout;
  const sessionId = params?.session_id;
  if (checkoutStatus === "success" && sessionId) {
    // Fallback credit reconciliation for local/dev when webhook forwarding is unavailable.
    await reconcileCheckoutSession(sessionId, session.user.id).catch(() => null);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      tokenBalance: true,
    },
  });

  if (!user) {
    redirect("/auth/signin");
  }

  return (
    <main className="mesh-bg min-h-screen p-6 sm:p-10">
      <TickerForm name={user.name} email={user.email} initialBalance={user.tokenBalance} />
    </main>
  );
}
