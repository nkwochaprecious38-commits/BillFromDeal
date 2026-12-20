export type PlanId = 'trial' | 'launch' | 'growth' | 'scale' | 'enterprise';

export interface Plan {
  id: PlanId;
  name: string;
  price: number | null;
  blurb: string;
  dealLimit: number | null;
  aiLimit: number | null;
  link?: string;
  features: string[];
  popular?: boolean;
}

// Public Stripe Payment Links (test mode). Override with NEXT_PUBLIC_STRIPE_LINK_* env vars for live mode.
const LINKS = {
  launch: process.env.NEXT_PUBLIC_STRIPE_LINK_LAUNCH || 'https://buy.stripe.com/test_bJe9AT7cYdBH3Fx5NE2Ji00',
  growth: process.env.NEXT_PUBLIC_STRIPE_LINK_GROWTH || 'https://buy.stripe.com/test_aFa8wP7cYdBHgsjgsi2Ji01',
  scale: process.env.NEXT_PUBLIC_STRIPE_LINK_SCALE || 'https://buy.stripe.com/test_3cIeVdgNyeFL2Bt4JA2Ji02',
};

export const PLANS: Plan[] = [
  {
    id: 'launch', name: 'Launch', price: 47, dealLimit: 25, aiLimit: 25, link: LINKS.launch,
    blurb: 'For freelancers and small teams turning their first deals into a billing routine.',
    features: ['Up to 25 active deals', 'Automated invoice schedules', 'Collections tracking & aging', 'ASC 606-style revenue schedules', 'Reporting dashboard', '25 AI contract extractions / month'],
  },
  {
    id: 'growth', name: 'Growth', price: 57, dealLimit: 100, aiLimit: 100, link: LINKS.growth, popular: true,
    blurb: 'For growing businesses that run more deals and need steadier cash flow.',
    features: ['Up to 100 active deals', 'Everything in Launch', 'AI payment reminder drafting', 'CSV export of invoices & deals', 'Priority email support', '100 AI contract extractions / month'],
  },
  {
    id: 'scale', name: 'Scale', price: 97, dealLimit: 500, aiLimit: 500, link: LINKS.scale,
    blurb: 'For teams with a high volume of contracts, milestones and renewals.',
    features: ['Up to 500 active deals', 'Everything in Growth', 'Milestone & multi-period billing', 'Revenue recognition schedules for every deal', 'Onboarding help', '500 AI contract extractions / month'],
  },
  {
    id: 'enterprise', name: 'Enterprise', price: null, dealLimit: null, aiLimit: null,
    blurb: 'For companies that need volume beyond Scale, custom limits or a tailored rollout.',
    features: ['Unlimited active deals', 'Custom AI limits', 'Custom onboarding', 'Direct line to the team'],
  },
];

export const TRIAL = { name: 'Free trial', dealLimit: 3, aiLimit: 3 };

export interface PlanInfo { id: PlanId; name: string; dealLimit: number | null; aiLimit: number | null; price: number | null }
export function planInfo(id: string | null | undefined): PlanInfo {
  if (!id || id === 'trial') return { id: 'trial', name: TRIAL.name, dealLimit: TRIAL.dealLimit, aiLimit: TRIAL.aiLimit, price: 0 };
  const p = PLANS.find((x) => x.id === id);
  return p ? { id: p.id, name: p.name, dealLimit: p.dealLimit, aiLimit: p.aiLimit, price: p.price } : planInfo('trial');
}

/** Stripe Payment Link with the user's identity attached so the webhook can match the payment to the account. */
export function checkoutUrl(plan: Plan, user: { id: string; email?: string | null }) {
  if (!plan.link) return '/contact';
  const u = new URL(plan.link);
  u.searchParams.set('client_reference_id', user.id);
  if (user.email) u.searchParams.set('prefilled_email', user.email);
  return u.toString();
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
