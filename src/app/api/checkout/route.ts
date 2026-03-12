import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getPackPriceId, getStripeClient } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const pack = String(body?.pack ?? "");
    const priceId = getPackPriceId(pack);

    if (!priceId) {
      return NextResponse.json({ message: "Invalid token pack." }, { status: 400 });
    }

    const origin = request.headers.get("origin") ?? process.env.NEXTAUTH_URL ?? "";
    const stripe = getStripeClient();
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/app?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/app?checkout=cancelled`,
      client_reference_id: session.user.id,
      metadata: { priceId },
    });

    if (!checkout.url) {
      return NextResponse.json({ message: "Unable to create checkout session." }, { status: 500 });
    }

    return NextResponse.json({ url: checkout.url });
  } catch {
    return NextResponse.json({ message: "Checkout failed." }, { status: 500 });
  }
}
