# Deploying BillFromDeal on Hostinger

BillFromDeal is a standard Next.js 15 app (Node runtime: API routes, middleware and server components),
so it needs **Hostinger Node.js hosting** (Business / Cloud web hosting with *Node.js Apps*, or a VPS).
Static-only/shared PHP hosting cannot run it.

## 1. Database (once)
1. Supabase Dashboard → **SQL Editor** → paste all of `supabase/schema.sql` → **Run**.
   The script is idempotent and every object is prefixed `bfd_` (the Supabase project is shared with other apps — nothing existing is touched).
2. Supabase → **Authentication → URL Configuration**: set *Site URL* to your domain and add
   `https://your-domain.com/auth/callback` to *Redirect URLs* (needed for password-reset and email-confirm links).
3. Supabase → **Authentication → Providers → Email**: leave *Confirm email* on for production
   (currently the project auto-confirms; sign-up works either way).

## 2. Create the Node.js app in hPanel
1. hPanel → **Websites → Add website → Node.js Apps**.
2. Import from GitHub: `nkwochaprecious38-commits/BillFromDeal` (branch `main`), or upload a ZIP.
3. Framework: **Next.js**. Node version: **22** (≥ 20.9).
4. Build command: `npm install && npm run build`  
   Start command: `npm start` (listens on the `PORT` Hostinger provides).
5. **Environment variables** (hPanel → app → Environment variables). `NEXT_PUBLIC_*` values are baked in at build time,
   so set them *before* the first build and rebuild after changing them:

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | `https://your-domain.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | for payments | **secret** — used only by the Stripe webhook |
| `STRIPE_WEBHOOK_SECRET` | for payments | `whsec_…` from the Stripe webhook endpoint |
| `GEMINI_API_KEY` | for AI | **secret** |
| `GEMINI_MODEL` | no | default `gemini-2.5-flash` |
| `NEXT_PUBLIC_STRIPE_LINK_LAUNCH/GROWTH/SCALE` | no | default to the Stripe *test* links in `lib/plans.ts`; set live links for production |

6. Attach your domain and enable the free SSL certificate.

## 3. Stripe (so plans activate)
1. For each Payment Link → *After payment* → redirect to `https://your-domain.com/app/billing?paid=1`.
2. Stripe → Developers → **Webhooks → Add endpoint**: `https://your-domain.com/api/stripe/webhook`,
   events `checkout.session.completed`, `customer.subscription.deleted`, `invoice.payment_failed`.
   Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
3. Plans are matched by amount: **$47 → Launch, $57 → Growth, $97 → Scale** (see `PLAN_BY_AMOUNT` in
   `app/api/stripe/webhook/route.ts`). Change both places if you change prices.
4. A redirect alone never activates a plan: only a signature-verified webhook does. To grant a plan manually:
   `update public.bfd_profiles set plan='growth', plan_status='active' where email='user@example.com';`

## 4. Smoke test
`/` loads → **Get started** → sign up → lands in `/app` → **Sign out** → `/app` redirects to `/login` → sign in works.
