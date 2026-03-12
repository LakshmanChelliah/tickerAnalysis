# WhyTicker

Data-backed **BUY / SELL / HOLD / AVOID** recommendations for stock tickers. Users sign up, receive starter tokens, and can purchase token packs to generate ticker recommendations.

---

## Tech Stack

| Layer        | Technology |
|-------------|------------|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) |
| **Language**  | TypeScript |
| **UI**        | React 19, Tailwind CSS 4, Framer Motion |
| **Auth**      | NextAuth.js 4 (Credentials + JWT, Prisma adapter) |
| **Database**  | PostgreSQL via [Prisma](https://www.prisma.io) ORM |
| **Payments**  | [Stripe](https://stripe.com) Checkout (one-time token packs) |
| **Validation**| Zod |

---

## System Overview

WhyTicker is a full-stack web app where:

1. **Landing** — Unauthenticated users see the marketing page; signed-in users are redirected to the app.
2. **Auth** — Email/password sign-up and sign-in via NextAuth with credentials; sessions are JWT-based and backed by Prisma for user data.
3. **App** — Authenticated users see their token balance and can request ticker recommendations (tokens are consumed per request).
4. **Tokens** — New users get 5 free tokens. Additional tokens are sold in packs (10 / 50 / 100) via Stripe Checkout.
5. **Payments** — Checkout creates a Stripe session; on success, a webhook (`checkout.session.completed`) records the purchase in the DB and increments the user’s `tokenBalance`.

The app talks to **PostgreSQL** (schema: users, accounts, sessions, purchases) and **Stripe** (products/prices and webhooks). All env (DB URL, NextAuth secret/URL, Stripe keys and price IDs) is configured via `.env.local` for local runs.

---

## Architecture (UML-style)

High-level components and data flow:

```mermaid
flowchart TB
    subgraph Client["Client (Browser)"]
        Landing["Landing / Marketing"]
        SignIn["Sign In / Sign Up"]
        App["App Dashboard"]
        Tokens["Token Store"]
    end

    subgraph NextJS["Next.js App"]
        API["API Routes"]
        Auth["NextAuth (JWT)"]
    end

    subgraph API_Routes["API Routes"]
        Signup["POST /api/auth/signup"]
        NextAuthRoute["/api/auth/*"]
        Checkout["POST /api/checkout"]
        Webhook["POST /api/webhooks/stripe"]
    end

    subgraph External["External Services"]
        DB[(PostgreSQL)]
        Stripe["Stripe API"]
    end

    Landing --> SignIn
    SignIn --> NextAuthRoute
    SignIn --> Signup
    App --> API
    Tokens --> Checkout
    Checkout --> Stripe
    Stripe --> Webhook
    Webhook --> DB
    Signup --> DB
    NextAuthRoute --> Auth
    Auth --> DB
    API --> Auth
    API --> DB
```

Data model (entities and relations):

```mermaid
erDiagram
    User ||--o{ Account : has
    User ||--o{ Session : has
    User ||--o{ Purchase : has

    User {
        string id PK
        string name
        string email UK
        string passwordHash
        int tokenBalance
        datetime createdAt
        datetime updatedAt
    }

    Account {
        string id PK
        string userId FK
        string provider
        string providerAccountId
    }

    Session {
        string id PK
        string sessionToken UK
        string userId FK
        datetime expires
    }

    Purchase {
        string id PK
        string userId FK
        string stripeSessionId UK
        string stripePriceId
        int tokens
        datetime createdAt
    }
```

---

## Local Deployment

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **PostgreSQL** (local instance or hosted, e.g. [Neon](https://neon.tech), Supabase)
- **Stripe** account ([dashboard](https://dashboard.stripe.com))

### 1. Clone and install

```bash
git clone <repo-url>
cd WhyTicker
npm install
```

### 2. Environment variables

Start from the committed template and create your local env file:

```bash
cp .env.example .env.local
# PowerShell alternative:
copy .env.example .env.local
```

Then set values in `.env.local`:

```bash
# Database (required)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"

# NextAuth (required for auth)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<generate-a-random-secret e.g. openssl rand -base64 32>"

# Stripe (required for payments)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."   # from stripe listen (see step 5)
STRIPE_PRICE_10_TOKENS="price_..."  # after running stripe:setup-products
STRIPE_PRICE_50_TOKENS="price_..."
STRIPE_PRICE_100_TOKENS="price_..."
```

- **`DATABASE_URL`** — PostgreSQL connection string (for local Postgres you can omit `?sslmode=require`).
- **`NEXTAUTH_SECRET`** — Random string; e.g. `openssl rand -base64 32`.
- **`NEXTAUTH_URL`** — Must be `http://localhost:3000` for local dev.

### Git safety for secrets

- `.env*` is ignored by Git via `.gitignore`, so `.env.local` will not be committed.
- Keep real secrets only in `.env.local` (local) and your host environment settings (production).
- Before commit/push, verify no env files are staged:

```bash
git status
git diff --cached --name-only
```

- If `.env`/`.env.local` appears in staged files, remove it before committing:

```bash
git restore --staged .env .env.local
```

### 3. Database setup

```bash
npm run prisma:generate
npm run prisma:migrate
```

Use the same `DATABASE_URL` as in `.env.local` (Prisma reads it from the environment; `dotenv -e .env.local` is used by the migrate script).

### 4. Stripe products and price IDs

Create products and prices once, then put the returned price IDs into `.env.local`:

```bash
npm run stripe:setup-products
```

Copy the printed `STRIPE_PRICE_10_TOKENS`, `STRIPE_PRICE_50_TOKENS`, and `STRIPE_PRICE_100_TOKENS` into `.env.local`.

### 5. Stripe webhook (local)

In a separate terminal, forward webhooks to your app:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Stripe will print a **webhook signing secret** (e.g. `whsec_...`). Set that as `STRIPE_WEBHOOK_SECRET` in `.env.local` and restart the Next.js server.

### 6. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You can sign up, sign in, open the app and token store, and complete a test payment (use Stripe test cards, e.g. `4242 4242 4242 4242`).

### Quick reference

| Task              | Command |
|-------------------|--------|
| Dev server        | `npm run dev` |
| Build             | `npm run build` |
| Start (production)| `npm run start` |
| Prisma generate   | `npm run prisma:generate` |
| Prisma migrate    | `npm run prisma:migrate` |
| Create Stripe products | `npm run stripe:setup-products` |
| Local webhook     | `stripe listen --forward-to localhost:3000/api/webhooks/stripe` |

---

## Stripe (one-time payments)

WhyTicker uses [Stripe Checkout](https://docs.stripe.com/payments/checkout) for one-time token-pack purchases.

1. **API keys** — From [Stripe Dashboard → API keys](https://dashboard.stripe.com/apikeys): set `STRIPE_SECRET_KEY` in `.env.local` (and in your production env).
2. **Products and prices** — Run `npm run stripe:setup-products` and add the printed `STRIPE_PRICE_*` values to `.env.local`.
3. **Webhook** — Local: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and set `STRIPE_WEBHOOK_SECRET` to the signing secret. Production: add a webhook in [Dashboard → Webhooks](https://dashboard.stripe.com/webhooks) with URL `https://your-domain.com/api/webhooks/stripe` and event `checkout.session.completed`, then set `STRIPE_WEBHOOK_SECRET` in your host (e.g. Vercel).

---

## Deploy on Vercel

1. Push the repo and import the project in [Vercel](https://vercel.com).
2. Set all env vars (including `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, and Stripe keys/price IDs/webhook secret).
3. Deploy. Use the production URL for `NEXTAUTH_URL` and for the Stripe webhook endpoint.

---

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://www.prisma.io/docs)
- [Stripe Checkout](https://docs.stripe.com/payments/checkout)
