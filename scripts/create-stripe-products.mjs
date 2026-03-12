/**
 * Set up Stripe products and pricing for WhyTicker token packs.
 * Run once to create products; then add the printed price IDs to .env.local.
 *
 * Usage (from project root):
 *   node --env-file=.env.local scripts/create-stripe-products.mjs
 *
 * Or set STRIPE_SECRET_KEY in your environment, then:
 *   node scripts/create-stripe-products.mjs
 *
 * Obtain STRIPE_SECRET_KEY from https://dashboard.stripe.com/apikeys
 */

import Stripe from "stripe";

const tokenPacks = [
  { name: "10 Ticker Searches", tokens: 10, unitAmountCents: 499 },
  { name: "50 Ticker Searches", tokens: 50, unitAmountCents: 1999 },
  { name: "100 Ticker Searches", tokens: 100, unitAmountCents: 3499 },
];

async function createProductAndPrice(stripe, { name, tokens, unitAmountCents }) {
  const product = await stripe.products.create({
    name,
    description: `${tokens} credits for WhyTicker ticker recommendations.`,
    default_price_data: {
      currency: "usd",
      unit_amount: unitAmountCents,
    },
  });

  const priceId = typeof product.default_price === "string"
    ? product.default_price
    : product.default_price?.id;

  if (!priceId) {
    throw new Error(`No default price for product ${product.id}`);
  }

  return { productId: product.id, priceId, tokens };
}

async function main() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    console.error("Missing STRIPE_SECRET_KEY. Set it in .env.local or your environment.");
    process.exit(1);
  }

  const stripe = new Stripe(secretKey);
  const results = [];

  for (const pack of tokenPacks) {
    const { priceId, tokens } = await createProductAndPrice(stripe, pack);
    results.push({ tokens, priceId });
    console.log(`Created: ${pack.name} -> price ${priceId}`);
  }

  console.log("\nAdd these to your .env.local (or Vercel env):\n");
  console.log(`STRIPE_PRICE_10_TOKENS="${results.find((r) => r.tokens === 10)?.priceId ?? ""}"`);
  console.log(`STRIPE_PRICE_50_TOKENS="${results.find((r) => r.tokens === 50)?.priceId ?? ""}"`);
  console.log(`STRIPE_PRICE_100_TOKENS="${results.find((r) => r.tokens === 100)?.priceId ?? ""}"`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
