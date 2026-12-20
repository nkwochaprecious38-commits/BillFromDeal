import Link from 'next/link';
import type { Metadata } from 'next';
import { Repeat, Receipt, Layers, CalendarClock, Coins, ListChecks } from 'lucide-react';
import { MODELS } from '@/lib/content/models';
import { Art, FinalCta, LinkArrow, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';

export const metadata: Metadata = { title: 'Billing & Pricing Models', description: 'Subscription, fixed-fee and milestone billing, all from the same deal record.' };
const ICONS = [[Repeat, CalendarClock, Receipt, Coins, Layers], [Receipt, Coins, CalendarClock, Layers, Repeat], [ListChecks, Receipt, Layers, Coins, CalendarClock]];

export default function Models() {
  return (
    <>
      <PageHero eyebrow="Billing & Pricing Models" title="Billing models built for every deal" sub="However you charge, the deal record carries the terms — and the invoices follow." />
      <section className="container-x pb-24 space-y-6">
        {MODELS.map((m, i) => (
          <Reveal key={m.slug}>
            <div className="grid gap-8 rounded-xl bg-mist p-6 md:p-10 lg:grid-cols-2 lg:items-center">
              <div className={i % 2 ? 'lg:order-2' : ''}>
                <h2 className="h-card">{m.name}</h2>
                <p className="mb-8 mt-3 max-w-md text-[15px] leading-relaxed text-body">{m.short}. {m.sub}</p>
                <LinkArrow href={`/billing-models/${m.slug}`}>Learn more</LinkArrow>
              </div>
              <Art icons={ICONS[i]} height="h-[260px] md:h-[320px]" />
            </div>
          </Reveal>
        ))}
        <p className="pt-4 text-sm text-muted">Usage-based and metered billing are not supported yet. See <Link href="/integrations" className="underline">what is on the roadmap</Link>.</p>
      </section>
      <FinalCta />
    </>
  );
}
