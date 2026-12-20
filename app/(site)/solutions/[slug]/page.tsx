import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Receipt, Coins, FileText, Gauge, Layers, LineChart, Workflow, Bot } from 'lucide-react';
import { SOLUTIONS, getSolution } from '@/lib/content/solutions';
import { Art, FinalCta, LinkArrow, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';

export const generateStaticParams = () => SOLUTIONS.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getSolution((await params).slug);
  return s ? { title: s.name, description: s.sub } : {};
}
const ICONS = [[Workflow, Layers, Receipt, FileText, Bot], [Coins, Gauge, Receipt, Bot, Layers], [LineChart, Layers, Coins, FileText, Gauge], [Gauge, LineChart, Coins, Layers, Receipt]];

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getSolution((await params).slug);
  if (!s) notFound();
  return (
    <>
      <div className="sticky top-[74px] z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-12 items-center gap-6 overflow-x-auto text-sm [scrollbar-width:none]">
          <span className="font-medium">{s.name}</span><span className="h-4 w-px bg-line" />
          {s.blocks.map((b, i) => <a key={b.tag} href={`#b${i}`} className="shrink-0 text-muted hover:text-ink">{b.tag}</a>)}
          <Link href="/signup" className="btn btn-brand ml-auto h-8 shrink-0 px-3 text-[13px]">Get started</Link>
        </div>
      </div>
      <PageHero eyebrow={s.name} title={s.title} sub={s.sub} />
      <section className="container-x pb-16">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          {s.stats.map((x) => (
            <div key={x.l} className="bg-white p-8"><p className="text-6xl font-light tracking-tight">{x.v}</p><p className="mt-3 text-sm text-muted">{x.l}</p></div>
          ))}
        </div>
        <p className="mx-auto mt-20 max-w-3xl text-center text-[clamp(1.5rem,3vw,2.25rem)] leading-tight tracking-tight">{s.statement}</p>
      </section>
      {s.blocks.map((b, i) => (
        <section key={b.tag} id={`b${i}`} className={`scroll-mt-32 py-20 md:py-28 ${i % 2 === 0 ? 'bg-mist' : ''}`}>
          <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal className={i % 2 ? 'lg:order-2' : ''}>
              <p className="mb-5 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand">{b.tag}</p>
              <h2 className="h-section max-w-[16ch]">{b.title}</h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-body">{b.desc}</p>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {b.items.map((it) => (<div key={it.t} className="border-t border-line pt-4"><p className="font-medium">{it.t}</p><p className="mt-1 text-sm leading-relaxed text-body">{it.d}</p></div>))}
              </div>
              {b.link && <div className="mt-8"><LinkArrow href={b.link.href}>{b.link.label}</LinkArrow></div>}
            </Reveal>
            <Reveal delay={80}><Art icons={ICONS[i % 4]} height="h-[300px] md:h-[420px]" /></Reveal>
          </div>
        </section>
      ))}
      <FinalCta />
    </>
  );
}
