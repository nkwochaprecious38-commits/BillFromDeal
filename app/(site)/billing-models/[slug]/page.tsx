import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Check, Repeat, Receipt, Layers, CalendarClock, Coins } from 'lucide-react';
import { MODELS, getModel } from '@/lib/content/models';
import { Art, FinalCta, LinkArrow, PageHero } from '@/components/site/ui';

export const generateStaticParams = () => MODELS.map((m) => ({ slug: m.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = getModel((await params).slug); return m ? { title: m.name, description: m.sub } : {};
}
export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const m = getModel((await params).slug);
  if (!m) notFound();
  return (
    <>
      <PageHero eyebrow={m.name} title={m.title} sub={m.sub} />
      <section className="container-x pb-20"><Art icons={[Repeat, CalendarClock, Receipt, Coins, Layers]} height="h-[320px] md:h-[460px]" /></section>
      <section className="container-x pb-24">
        <h2 className="h-section mb-12 max-w-[14ch]">How it works</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {m.how.map((h, n) => (<div key={h.t} className="border-t border-line pt-6"><p className="font-mono text-xs text-muted">0{n + 1}</p><h3 className="mt-6 text-xl tracking-tight">{h.t}</h3><p className="mt-3 text-[15px] leading-relaxed text-body">{h.d}</p></div>))}
        </div>
        <div className="mt-16 rounded-xl bg-mist p-8 md:p-12">
          <h3 className="h-card mb-6">A good fit for</h3>
          <ul className="grid gap-4 md:grid-cols-3">{m.good.map((g) => <li key={g} className="flex items-center gap-3"><Check size={18} className="text-brand" />{g}</li>)}</ul>
          {m.note && <p className="mt-6 text-sm text-muted">{m.note}</p>}
        </div>
        <div className="mt-10"><LinkArrow href="/billing-models">All billing models</LinkArrow></div>
      </section>
      <FinalCta />
    </>
  );
}
