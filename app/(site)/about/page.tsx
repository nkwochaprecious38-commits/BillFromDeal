import type { Metadata } from 'next';
import { Eye, Scale, ShieldCheck, Sparkles, Handshake, Coins, FileText, Receipt } from 'lucide-react';
import { Art, FinalCta, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';

export const metadata: Metadata = { title: 'About', description: 'The mission behind BillFromDeal.' };

export default function About() {
  return (
    <>
      <PageHero eyebrow="The BillFromDeal mission" title="Making every deal as easy to bill as it was to sign." sub="We are building a deal-to-cash platform that lets small and growing businesses run billing, collections and revenue reporting with the discipline of a finance department." />
      <section className="container-x pb-24"><Art icons={[Handshake, FileText, Receipt, Coins, Sparkles]} height="h-[320px] md:h-[480px]" /></section>
      <section className="container-x pb-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <h2 className="h-section max-w-[14ch]">Why we built BillFromDeal</h2>
          <div className="space-y-5 text-[17px] leading-relaxed text-body">
            <p>Closing a deal is the hard part. Yet in too many businesses, what follows is a trail of copy-pasted invoices, forgotten due dates and spreadsheets nobody fully trusts.</p>
            <p>We believe the signed deal should be the single source of truth. Enter it once, and the invoices, the collections follow-up and the revenue schedule should flow from it — accurately, to the cent, and without re-keying.</p>
            <p>We use AI where it is strong, reading documents and drafting messages, and we keep it away from arithmetic. Every number you see is calculated by deterministic code you can check by hand.</p>
          </div>
        </div>
      </section>
      <section className="bg-mist py-20 md:py-28">
        <div className="container-x">
          <h2 className="h-section mb-14">What we believe</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {[
              [Eye, 'Be transparent', 'Every figure should trace back to a deal you can open. No black boxes.'],
              [Scale, 'Be exact', 'Invoices add up to the cent. Revenue reconciles to the contract.'],
              [ShieldCheck, 'Respect the data', 'Your customers and contracts are yours alone — private by default.'],
              [Sparkles, 'Keep AI honest', 'AI drafts, people approve, code calculates.'],
            ].map(([I, t, d], n) => { const Ic = I as typeof Eye; return (
              <Reveal key={t as string} delay={n * 60}><div className="h-full rounded-xl bg-white p-7"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white"><Ic size={22} strokeWidth={1.6} /></div><h3 className="mt-10 text-xl tracking-tight">{t as string}</h3><p className="mt-3 text-[15px] leading-relaxed text-body">{d as string}</p></div></Reveal>); })}
          </div>
        </div>
      </section>
      <FinalCta title="Ready to shape what’s next?" />
    </>
  );
}
