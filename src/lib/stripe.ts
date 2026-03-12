import Stripe from "stripe";

function getSecretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is missing");
  }
  return key;
}

let stripeClient: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (!stripeClient) {
    stripeClient = new Stripe(getSecretKey(), {});
  }
  return stripeClient;
}

export function getPackPriceId(pack: string) {
  if (pack === "10") return process.env.STRIPE_PRICE_10_TOKENS;
  if (pack === "50") return process.env.STRIPE_PRICE_50_TOKENS;
  if (pack === "100") return process.env.STRIPE_PRICE_100_TOKENS;
  return undefined;
}

export function getTokenAmountForPrice(priceId: string | null | undefined): number {
  if (!priceId) return 0;
  if (priceId === process.env.STRIPE_PRICE_10_TOKENS) return 10;
  if (priceId === process.env.STRIPE_PRICE_50_TOKENS) return 50;
  if (priceId === process.env.STRIPE_PRICE_100_TOKENS) return 100;
  return 0;
}
