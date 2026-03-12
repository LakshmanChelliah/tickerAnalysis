import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStripeClient, getTokenAmountForPrice } from "@/lib/stripe";

export async function reconcileCheckoutSession(sessionId: string, expectedUserId?: string) {
  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== "paid") {
    return { ok: false as const, reason: "not-paid" as const };
  }

  const userId = session.client_reference_id;
  const priceId = String(session.metadata?.priceId ?? "");
  const tokens = getTokenAmountForPrice(priceId);

  if (!userId || tokens <= 0) {
    return { ok: false as const, reason: "invalid-session-data" as const };
  }

  if (expectedUserId && userId !== expectedUserId) {
    return { ok: false as const, reason: "user-mismatch" as const };
  }

  try {
    await prisma.$transaction([
      prisma.purchase.create({
        data: {
          userId,
          stripeSessionId: session.id,
          stripePriceId: priceId,
          tokens,
        },
      }),
      prisma.user.update({
        where: { id: userId },
        data: { tokenBalance: { increment: tokens } },
      }),
    ]);
    return { ok: true as const, tokens };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: true as const, tokens };
    }
    throw error;
  }
}
