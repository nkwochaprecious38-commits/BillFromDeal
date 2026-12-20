import type { Metadata } from 'next';
import { Check, Clock } from 'lucide-react';
import { PageHero, FinalCta } from '@/components/site/ui';

export const metadata: Metadata = { title: 'Integrations', description: 'What BillFromDeal connects to today and what is on the roadmap.' };

const LIVE = [
  { n: 'Stripe', d: 'Subscribe to a plan through Stripe Payment Links. Verified payments activate your plan automatically via webhook.' },
  { n: 'CSV export', d: 'Export deals and invoices for your accountant or spreadsheets.' },
  { n: 'Supabase', d: 'Authentication, database and private contract storage.' },
  { n: 'Google Gemini', d: 'Contract extraction and reminder drafting.' },
];
const PLANNED = ['QuickBooks Online', 'Xero', 'NetSuite', 'Sage Intacct', 'HubSpot', 'Salesforce', 'Slack', 'DocuSign', 'PandaDoc', 'Plaid'];

export default function Integrations() {
  return (
    <>
      <PageHero eyebrow="Integrations" title="Connect the tools around your deals" sub="Here is exactly what works today, and what we are planning next." />
      <section className="container-x pb-20">
        <h2 className="h-card mb-6">Available today</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {LIVE.map((i) => (<div key={i.n} className="flex gap-4 rounded-xl bg-mist p-6"><span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-white"><Check size={14} strokeWidth={3} /></span><div><p className="text-lg font-medium">{i.n}</p><p className="mt-1 text-[15px] leading-snug text-body">{i.d}</p></div></div>))}
        </div>
        <h2 className="h-card mb-2 mt-16">On the roadmap</h2>
        <p className="mb-6 text-[15px] text-body">These are not available yet. We list them so you can see where we are heading.</p>
        <div className="flex flex-wrap gap-3">{PLANNED.map((p) => <span key={p} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-body"><Clock size={13} className="text-muted" />{p} <span className="text-xs text-muted">· planned</span></span>)}</div>
      </section>
      <FinalCta />
    </>
  );
}
