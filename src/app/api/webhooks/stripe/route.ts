import { Prisma } from "@prisma/client";
import { getStripeClient, getTokenAmountForPrice } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !secret) {
    return new Response("Missing webhook configuration", { status: 400 });
  }

  let event;
  try {
    const stripe = getStripeClient();
    const body = await request.text();
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const checkoutSession = event.data.object;
    const stripeSessionId = checkoutSession.id;
    const userId = checkoutSession.client_reference_id;
    const priceId = String(checkoutSession.metadata?.priceId ?? "");
    const tokens = getTokenAmountForPrice(priceId);

    if (userId && tokens > 0) {
      try {
        await prisma.$transaction([
          prisma.purchase.create({
            data: {
              userId,
              stripeSessionId,
              stripePriceId: priceId,
              tokens,
            },
          }),
          prisma.user.update({
            where: { id: userId },
            data: { tokenBalance: { increment: tokens } },
          }),
        ]);
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
          return new Response("Already processed", { status: 200 });
        }
        return new Response("Webhook processing failed", { status: 500 });
      }
    }
  }

  return new Response("ok", { status: 200 });
}
