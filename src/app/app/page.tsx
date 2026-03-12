import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TickerForm } from "@/components/TickerForm";

export default async function AppPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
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
