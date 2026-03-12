import { getStripeClient } from "@/lib/stripe";
import { reconcileCheckoutSession } from "@/lib/checkout-reconcile";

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
    try {
      await reconcileCheckoutSession(checkoutSession.id);
    } catch {
      return new Response("Webhook processing failed", { status: 500 });
    }
  }

  return new Response("ok", { status: 200 });
}
