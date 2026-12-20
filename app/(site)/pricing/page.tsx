import Link from 'next/link';
import type { Metadata } from 'next';
import { Check, Minus, Sparkles } from 'lucide-react';
import { PLANS, checkoutUrl } from '@/lib/plans';
import { createClient } from '@/lib/supabase/server';
import { FinalCta, Section } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';

export const metadata: Metadata = { title: 'Pricing', description: 'Simple monthly pricing for BillFromDeal. AI is included on every plan.' };

const ROWS: { group: string; rows: [string, (boolean | string)[]][] }[] = [
  { group: 'Deals & billing', rows: [
    ['Active deals', ['25', '100', '500', 'Unlimited']],
    ['Automated invoice schedules', [true, true, true, true]],
    ['Monthly, quarterly, annual, one-time & milestone', [true, true, true, true]],
    ['Contract storage', [true, true, true, true]],
  ] },
  { group: 'Collections', rows: [
    ['Receivables ledger & aging', [true, true, true, true]],
    ['AI payment reminder drafts', [false, true, true, true]],
    ['CSV export', [false, true, true, true]],
  ] },
  { group: 'Revenue & reporting', rows: [
    ['Dashboard, MRR & ARR', [true, true, true, true]],
    ['Ratable revenue recognition schedules', [true, true, true, true]],
    ['Portfolio recognition view', [false, false, true, true]],
  ] },
  { group: 'AI & support', rows: [
    ['AI contract extractions / month', ['25', '100', '500', 'Custom']],
    ['Support', ['Email', 'Priority email', 'Priority + onboarding', 'Direct line']],
  ] },
];

export default async function Pricing() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const cta = (id: string) => {
    const plan = PLANS.find((p) => p.id === id)!;
    if (!plan.price) return { href: '/contact', label: 'Talk to us' };
    return user ? { href: checkoutUrl(plan, user), label: `Choose ${plan.name}` } : { href: `/signup?plan=${id}`, label: 'Get started' };
  };
  return (
    <>
      <section className="container-x pb-10 pt-16 md:pt-24">
        <p className="mb-8">Pricing</p>
        <h1 className="h-hero max-w-[18ch]">Start billing in minutes.<br /><span className="text-muted">Scale with confidence.</span></h1>
        <p className="lead mt-6 max-w-lg text-lg">BillFromDeal is the deal-to-cash platform for modern businesses. Try it free on your first three deals.</p>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-sm font-medium text-brand"><Sparkles size={14} /> AI included in every plan</p>
      </section>

      <section className="container-x pb-20">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p) => {
            const c = cta(p.id);
            return (
              <Reveal key={p.id}>
                <div className={`relative flex h-full flex-col rounded-xl border p-7 ${p.popular ? 'border-brand bg-brand-50/40 shadow-[0_20px_50px_-30px_rgba(37,99,235,.6)]' : 'border-line bg-mist/50'}`}>
                  {p.popular && <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">Most popular</span>}
                  <h2 className="text-2xl tracking-tight">{p.name}</h2>
                  <p className="mt-3 min-h-[60px] text-[15px] leading-snug text-body">{p.blurb}</p>
                  <p className="mt-6 flex items-baseline gap-1">{p.price ? <><span className="text-5xl font-light tracking-tight">${p.price}</span><span className="text-sm text-muted">/ month</span></> : <span className="text-4xl font-light tracking-tight">Custom</span>}</p>
                  <p className="mt-2 text-sm text-muted">{p.dealLimit ? `Up to ${p.dealLimit} active deals` : 'Unlimited active deals'}</p>
                  <Link href={c.href} className={`btn btn-lg mt-6 ${p.popular ? 'btn-brand' : 'btn-dark'}`}>{c.label}</Link>
                  <ul className="mt-7 space-y-3 border-t border-line pt-6">
                    {p.features.map((f) => <li key={f} className="flex items-start gap-3 text-[14px] leading-snug"><Check size={16} className="mt-0.5 shrink-0 text-brand" />{f}</li>)}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 text-sm text-muted">Prices in USD, billed monthly through Stripe. Cancel any time.</p>
      </section>

      <Section className="!pt-0">
        <h2 className="h-section">What’s included</h2>
        <p className="mb-10 mt-4 text-[15px] text-body">Every feature, every tier — so you know exactly what you’re getting.</p>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-mist"><tr><th className="th w-[34%]" />{PLANS.map((p) => <th key={p.id} className="th text-base font-medium text-ink">{p.name}</th>)}</tr></thead>
            {ROWS.map((g) => (
              <tbody key={g.group}>
                <tr><td colSpan={5} className="bg-mist/60 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-muted">{g.group}</td></tr>
                {g.rows.map(([label, vals]) => (
                  <tr key={label}><td className="td">{label}</td>{vals.map((v, i) => <td key={i} className="td">{v === true ? <Check size={16} className="text-brand" /> : v === false ? <Minus size={16} className="text-line" /> : v}</td>)}</tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </Section>

      <Section className="!pt-0">
        <div className="rounded-xl bg-night p-8 text-white md:p-12">
          <p className="text-sm text-white/60">AI</p>
          <h2 className="h-section mt-4 max-w-[18ch] text-white">AI is included. We don’t charge extra for it.</h2>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/70">Contract extraction and reminder drafting come with every plan, with a monthly allowance that scales with the plan you choose.</p>
        </div>
      </Section>

      <Section className="!pt-0">
        <h2 className="h-section mb-10">Questions</h2>
        <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {[
            ['What happens after the free trial?', 'You keep your account and data. Your first three active deals are free; to add more, choose a plan.'],
            ['How do I pay?', 'Plans are paid through secure Stripe checkout. Your plan activates once Stripe confirms the payment — a redirect alone does not unlock anything.'],
            ['Can I change plans?', 'Yes. Pick a different plan from the Billing page at any time.'],
            ['Is my data private?', 'Yes. Every row is protected with row-level security and contracts live in private storage.'],
          ].map(([q, a]) => <div key={q} className="border-t border-line pt-5"><h3 className="font-medium">{q}</h3><p className="mt-2 text-[15px] leading-relaxed text-body">{a}</p></div>)}
        </div>
      </Section>
      <FinalCta />
    </>
  );
}
