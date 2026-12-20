import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { aiUsageThisMonth, loadProfile } from '@/lib/data';
import { PLANS, checkoutUrl, planInfo } from '@/lib/plans';
import { Card, PageTitle } from '@/components/app/ui';

export const metadata: Metadata = { title: 'Billing' };
export const dynamic = 'force-dynamic';

export default async function Billing({ searchParams }: { searchParams: Promise<{ plan?: string; paid?: string }> }) {
  const { plan: want, paid } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { profile } = await loadProfile(supabase, user!);
  const cur = planInfo(profile?.plan);
  const { count: deals } = await supabase.from('bfd_deals').select('id', { count: 'exact', head: true }).in('status', ['draft', 'active']);
  const ai = await aiUsageThisMonth(supabase);
  const bar = (v: number, max: number | null) => <div className="mt-2 h-1.5 rounded-full bg-line"><div className={`h-1.5 rounded-full ${max && v >= max ? 'bg-amber' : 'bg-brand'}`} style={{ width: `${max ? Math.min(100, (v / max) * 100) : 6}%` }} /></div>;
  const status = profile?.plan_status ?? 'trialing';
  return (
    <>
      <PageTitle title="Billing & plan" sub="Your subscription, usage and available plans." />
      {paid && (
        <div role="status" className="mb-6 rounded-lg border border-brand/20 bg-brand-50 p-4 text-sm text-brand-600">
          Thanks! We activate your plan only after Stripe confirms the payment to our servers. This usually takes a few seconds — refresh this page shortly. If your plan doesn’t update, <Link href="/contact" className="underline">contact us</Link>.
        </div>
      )}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card className="p-5"><p className="text-[13px] text-muted">Current plan</p><p className="mt-2 text-2xl tracking-tight">{cur.name}</p><p className="mt-1 text-sm capitalize text-body">{status.replace('_', ' ')}{cur.price ? ` · $${cur.price}/month` : ''}</p></Card>
        <Card className="p-5"><p className="text-[13px] text-muted">Active deals</p><p className="mt-2 text-2xl tracking-tight">{deals ?? 0}<span className="text-base text-muted"> / {cur.dealLimit ?? '∞'}</span></p>{bar(deals ?? 0, cur.dealLimit)}</Card>
        <Card className="p-5"><p className="text-[13px] text-muted">AI actions this month</p><p className="mt-2 text-2xl tracking-tight">{ai}<span className="text-base text-muted"> / {cur.aiLimit ?? '∞'}</span></p>{bar(ai, cur.aiLimit)}</Card>
      </div>
      {status === 'past_due' && <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">Your last payment failed. Update your payment method in Stripe or choose a plan below.</p>}
      {status === 'canceled' && <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">Your subscription is canceled. Choose a plan to add deals and use AI again.</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p) => {
          const isCur = cur.id === p.id && status === 'active';
          return (
            <div key={p.id} className={`card flex flex-col p-5 ${want === p.id ? 'ring-2 ring-brand' : ''} ${p.popular ? 'border-brand' : ''}`}>
              <div className="flex items-center justify-between"><h2 className="text-xl tracking-tight">{p.name}</h2>{p.popular && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] text-white">Popular</span>}</div>
              <p className="mt-3 text-3xl font-light tracking-tight">{p.price ? `$${p.price}` : 'Custom'}{p.price && <span className="text-sm text-muted"> /mo</span>}</p>
              <ul className="my-5 flex-1 space-y-2">{p.features.slice(0, 5).map((f) => <li key={f} className="flex gap-2 text-[13px] leading-snug"><Check size={14} className="mt-0.5 shrink-0 text-brand" />{f}</li>)}</ul>
              {isCur ? <span className="btn btn-outline cursor-default">Current plan</span> : p.price ? <a href={checkoutUrl(p, user!)} className="btn btn-brand">{cur.price && cur.price > p.price ? 'Switch' : 'Choose'} {p.name}</a> : <Link href="/contact" className="btn btn-dark">Talk to us</Link>}
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted">Payments are processed by Stripe. Plans activate automatically after Stripe confirms payment. Stripe is currently in test mode.</p>
    </>
  );
}
