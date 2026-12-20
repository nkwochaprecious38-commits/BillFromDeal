import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Check, Receipt, FileText, Repeat, CalendarClock, Coins, Bot, Gauge, BadgeDollarSign, Layers, LineChart, Workflow, ScanText, Sparkles } from 'lucide-react';
import { PRODUCTS, getProduct } from '@/lib/content/products';
import { Art, FinalCta, LinkArrow, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';

export const generateStaticParams = () => PRODUCTS.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: p.sub } : {};
}

const ICONS = [
  [Receipt, Repeat, CalendarClock, FileText, Coins], [ScanText, Sparkles, FileText, Layers, Coins],
  [Workflow, Receipt, Gauge, Coins, Layers], [Repeat, CalendarClock, Receipt, LineChart, Bot],
  [BadgeDollarSign, Bot, Gauge, Receipt, Coins], [LineChart, Layers, Gauge, Coins, CalendarClock],
];

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const others = PRODUCTS.filter((x) => x.slug !== p.slug);
  return (
    <>
      <div className="sticky top-[74px] z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-12 items-center gap-6 overflow-x-auto text-sm [scrollbar-width:none]">
          <span className="font-medium">{p.name}</span>
          <span className="h-4 w-px bg-line" />
          <a href="#why" className="text-muted hover:text-ink">Why BillFromDeal?</a>
          <a href="#features" className="text-muted hover:text-ink">Features</a>
          <a href="#sync" className="text-muted hover:text-ink">Data</a>
          <Link href="/signup" className="btn btn-brand ml-auto h-8 shrink-0 px-3 text-[13px]">Get started</Link>
        </div>
      </div>

      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} />

      <section id="why" className="container-x scroll-mt-32 pb-20 md:pb-28">
        <Art icons={ICONS[0]} height="h-[320px] md:h-[480px]" className="mb-20" />
        <Reveal>
          <p className="mb-6 text-sm text-muted">Why BillFromDeal?</p>
          <h2 className="h-section max-w-[18ch]">{p.whyTitle}</h2>
        </Reveal>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {p.why.map((w, n) => (
            <Reveal key={w.t} delay={n * 70}>
              <div className="border-t border-line pt-6">
                <p className="font-mono text-xs text-muted">0{n + 1}</p>
                <h3 className="mt-6 text-xl tracking-tight">{w.t}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-body">{w.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="features" className="scroll-mt-32 bg-mist py-20 md:py-28">
        <div className="container-x">
          <p className="mb-6 text-sm text-muted">Features</p>
          <h2 className="h-section max-w-[20ch]">{p.featTitle}</h2>
          <p className="mt-5 max-w-lg text-[15px] leading-snug text-body">{p.featSub}</p>
          <div className="mt-16 space-y-6">
            {p.features.map((f, n) => (
              <Reveal key={f.title}>
                <div className="grid gap-8 rounded-xl bg-white p-6 md:p-10 lg:grid-cols-2 lg:items-center lg:gap-14">
                  <div className={n % 2 ? 'lg:order-2' : ''}>
                    <p className="mb-5 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand">{f.tag}</p>
                    <h3 className="h-card max-w-[18ch]">{f.title}</h3>
                    <p className="mt-4 max-w-md text-[15px] leading-relaxed text-body">{f.desc}</p>
                    <ul className="mt-6 space-y-3">
                      {f.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-3 text-[15px]"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white"><Check size={12} strokeWidth={3} /></span>{b}</li>
                      ))}
                    </ul>
                  </div>
                  <Art icons={ICONS[(n + 1) % ICONS.length]} height="h-[280px] md:h-[360px]" className={n % 2 ? 'lg:order-1' : ''} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="sync" className="container-x scroll-mt-32 py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="mb-6 text-sm text-muted">Data</p>
            <h2 className="h-section max-w-[14ch]">{p.syncTitle}</h2>
          </Reveal>
          <Reveal delay={80}>
            <ul className="divide-y divide-line border-y border-line">
              {p.syncBullets.map((b) => <li key={b} className="flex items-start gap-4 py-5 text-[17px] leading-snug"><Check size={18} className="mt-1 shrink-0 text-brand" />{b}</li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="container-x pb-20 md:pb-28">
        <h2 className="h-card mb-8">Explore more product &amp; features</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {others.map((o) => (
            <div key={o.slug} className="group rounded-xl bg-mist p-6 transition hover:bg-[#eef0f3]">
              <p className="text-xl tracking-tight">{o.name}</p>
              <p className="mb-10 mt-2 text-[15px] text-body">{o.short}</p>
              <LinkArrow href={`/products/${o.slug}`}>Explore {o.name}</LinkArrow>
            </div>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
