# BillFromDeal

Turn every deal into a bill. A full-stack deal-to-cash platform: deals → automated invoice schedules → collections & aging →
ratable revenue recognition → reporting, with AI contract extraction and reminder drafting.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Auth, Postgres + RLS, Storage) · Stripe Payment Links · Google Gemini

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in values
# run supabase/schema.sql once in the Supabase SQL editor
npm run dev
```

## What is real vs. not yet
| Area | Status |
|---|---|
| Public site (home, 4 product pages, 4 solutions, 3 billing models, pricing, AI, integrations, resources + 4 articles, about, contact, security, legal) | Built |
| Auth: sign up, sign in, sign out, password reset, protected routes | Built, verified against the live Supabase project |
| Deals, invoices, customers, collections/aging, revenue recognition, reports, notifications, settings, billing | Built; needs `supabase/schema.sql` applied |
| Invoice schedules & revenue recognition maths | Deterministic, unit-tested (cent-exact; sums always equal contract value) |
| Database security (RLS, plan-tamper protection, plan limits) | Verified in an isolated Postgres test |
| AI extraction / reminders | Built; needs `GEMINI_API_KEY` (not yet supplied) |
| Payments | Stripe Payment Links (test mode) + signature-verified webhook; needs `STRIPE_WEBHOOK_SECRET` + `SUPABASE_SERVICE_ROLE_KEY` |
| Usage-based billing, accounting-system connectors (QuickBooks/NetSuite…) | **Not built** — listed as "planned" on the Integrations page |

See `docs/DEPLOY-HOSTINGER.md` for deployment and `.env.example` for every variable.

## Project layout
`app/(site)` marketing · `app/(account)` login/signup/reset · `app/app` the product · `app/api` AI + Stripe webhook ·
`lib/finance.ts` money maths · `lib/content` page copy · `supabase/schema.sql` database.
