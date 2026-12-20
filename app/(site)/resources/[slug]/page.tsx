import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { ARTICLES, getArticle } from '@/lib/content/articles';
import { FinalCta } from '@/components/site/ui';
import { shortDate } from '@/lib/finance';

export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = getArticle((await params).slug); return a ? { title: a.title, description: a.excerpt } : {};
}
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  return (
    <>
      <article className="container-x pb-24 pt-14 md:pt-20">
        <Link href="/resources" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft size={14} /> All resources</Link>
        <p className="mt-10 text-xs text-muted">{a.kind} <span className="mx-1">•</span> {shortDate(a.date).toUpperCase()}</p>
        <h1 className="h-hero mt-4 max-w-[20ch] !text-[clamp(2.25rem,5vw,3.75rem)]">{a.title}</h1>
        <div className="mt-14 max-w-2xl space-y-6">
          {a.body.map((b, i) => (<div key={i}>{b.h && <h2 className="mb-3 mt-6 text-2xl tracking-tight">{b.h}</h2>}<p className="text-[17px] leading-[1.7] text-body">{b.p}</p></div>))}
        </div>
      </article>
      <FinalCta />
    </>
  );
}
