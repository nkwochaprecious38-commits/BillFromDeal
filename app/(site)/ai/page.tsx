import type { Metadata } from 'next';
import { Bot, ScanText, FileCheck2, Gauge, ShieldCheck, Calculator, UserCheck, Receipt, BadgeDollarSign, Sparkles, FileText, Layers } from 'lucide-react';
import { Art, FinalCta, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';

export const metadata: Metadata = { title: 'AI', description: 'AI that reads your contracts and drafts your reminders — while deterministic code calculates every number.' };

export default function AI() {
  return (
    <>
      <PageHero eyebrow="AI" title="AI for deal paperwork. Math you can check." sub="BillFromDeal uses AI for the parts of billing that are reading and writing — and leaves every number to deterministic code." />
      <section className="container-x pb-24"><Art icons={[ScanText, Sparkles, Bot, FileCheck2, Receipt]} height="h-[320px] md:h-[480px]" dark /></section>

      <section className="container-x pb-24">
        <h2 className="h-section max-w-[16ch]">Two agents, each with one clear job.</h2>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {[
            { I: ScanText, t: 'Contract extraction', d: 'Upload a PDF or paste contract text. The AI returns customer, value, dates, billing frequency and payment terms as a structured draft. Nothing is saved until you review and approve it.', l: ['Structured, schema-validated output', 'Original file stored in private storage', 'Counts toward your monthly allowance'] },
            { I: BadgeDollarSign, t: 'Reminder drafting', d: 'For any overdue invoice, the AI drafts a courteous follow-up using the real invoice number, amount and due date. You edit it and send it from your own inbox.', l: ['Uses only real invoice data', 'Tone scales with how overdue it is', 'You stay in control of sending'] },
          ].map((c, n) => (
            <Reveal key={c.t} delay={n * 70}>
              <div className="h-full rounded-xl bg-mist p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white"><c.I size={26} strokeWidth={1.6} /></div>
                <h3 className="h-card mt-10">{c.t}</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-body">{c.d}</p>
                <ul className="mt-6 space-y-2 text-[15px]">{c.l.map((x) => <li key={x} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{x}</li>)}</ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-night py-20 text-white md:py-28">
        <div className="container-x">
          <p className="text-sm text-white/55">Controls</p>
          <h2 className="h-section mt-5 max-w-[18ch] text-white">Autonomous where it helps, controlled where it matters.</h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-xl bg-white/10 md:grid-cols-2 xl:grid-cols-4">
            {[
              [UserCheck, 'Human approval', 'AI output is always a draft. You approve before anything is stored.'],
              [Calculator, 'Deterministic maths', 'Invoice amounts, schedules, aging and revenue are calculated by code, never by a model.'],
              [Gauge, 'Usage limits', 'Each plan has a monthly AI allowance, tracked in your account.'],
              [ShieldCheck, 'Private by design', 'Your data is isolated by row-level security. Contracts are stored privately.'],
            ].map(([I, t, d]) => { const Ic = I as typeof Bot; return <div key={t as string} className="bg-night p-7"><Ic size={22} strokeWidth={1.5} className="text-brand" /><h3 className="mt-10 text-xl tracking-tight">{t as string}</h3><p className="mt-3 text-[15px] leading-relaxed text-white/65">{d as string}</p></div>; })}
          </div>
        </div>
      </section>

      <section className="container-x py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div><h2 className="h-section max-w-[14ch]">Give AI the context of your deals.</h2><p className="mt-5 max-w-md text-[15px] leading-relaxed text-body">Because customers, deals, invoices and payments share one record, the AI’s drafts are grounded in your real data — not generic text.</p></div>
          <Art icons={[FileText, Layers, Receipt, Bot, Sparkles]} height="h-[320px] md:h-[400px]" />
        </div>
      </section>
      <FinalCta />
    </>
  );
}
