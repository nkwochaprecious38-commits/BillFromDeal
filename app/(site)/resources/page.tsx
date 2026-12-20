import Link from 'next/link';
import type { Metadata } from 'next';
import { FileText, Sparkles, Coins } from 'lucide-react';
import { ARTICLES } from '@/lib/content/articles';
import { Art, FinalCta, SquareArrow } from '@/components/site/ui';
import { shortDate } from '@/lib/finance';

export const metadata: Metadata = { title: 'Resource Center', description: 'Guides and notes on billing, collections and revenue recognition.' };

export default async function Resources({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const list = ARTICLES.filter((a) => !kind || a.kind === kind);
  const tabs = [['All', '/resources'], ['Guides', '/resources?kind=Guide'], ['Blog', '/resources?kind=Blog']];
  return (
    <>
      <section className="container-x pb-10 pt-16 md:pt-24">
        <p className="mb-8">Resource Center</p>
        <h1 className="h-hero max-w-[14ch]">Learn how modern, intelligent billing works</h1>
        <div className="mt-10 flex gap-2">
          {tabs.map(([l, h]) => { const on = (l === 'All' && !kind) || (kind && l.startsWith(kind)); return <Link key={l} href={h} className={`btn h-9 ${on ? 'btn-dark' : 'btn-outline'}`}>{l}</Link>; })}
        </div>
      </section>
      <section className="container-x pb-24">
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => (
            <Link key={a.slug} href={`/resources/${a.slug}`} className="group">
              <Art icons={[FileText, Sparkles, Coins]} height="h-[240px]" className="transition group-hover:opacity-90" />
              <p className="mt-5 text-xs text-muted">{a.kind} <span className="mx-1">•</span> {shortDate(a.date).toUpperCase()}</p>
              <div className="mt-3 flex items-start justify-between gap-4"><h2 className="text-[22px] leading-snug tracking-tight group-hover:underline">{a.title}</h2><SquareArrow /></div>
              <p className="mt-3 text-[15px] leading-snug text-body">{a.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
