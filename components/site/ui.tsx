import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Reveal } from './Reveal';

/** Reference signature: heading in ink followed by a second clause in muted grey. */
export function TwoTone({ a, b, className = '', as: Tag = 'h2' }: { a: string; b?: string; className?: string; as?: 'h1' | 'h2' }) {
  return (
    <Tag className={`h-section ${className}`}>
      {a}
      {b && <><br /><span className="text-muted">{b}</span></>}
    </Tag>
  );
}

export function LinkArrow({ href, children, dark = false }: { href: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <Link href={href} className={`link-arrow ${dark ? 'border-white/25 text-white hover:border-white' : ''}`}>
      {children}
      <span className="dot"><ChevronRight size={12} strokeWidth={3} /></span>
    </Link>
  );
}

export function SquareArrow({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`icon-btn ${dark ? 'border-white/20 bg-white/10 text-white' : ''}`} aria-hidden>
      <ArrowUpRight size={15} />
    </span>
  );
}

/** Abstract, data-free illustration: icon tiles floating on a dotted field. Not a product mock-up. */
export function Art({ icons, dark = false, className = '', height = 'h-[360px]' }: { icons: LucideIcon[]; dark?: boolean; className?: string; height?: string }) {
  const pos = [
    { l: '12%', t: '16%', s: 84, c: 'bg-brand text-white' },
    { l: '56%', t: '8%', s: 64, c: 'bg-amber text-ink' },
    { l: '34%', t: '46%', s: 104, c: dark ? 'bg-white text-ink' : 'bg-night text-white' },
    { l: '72%', t: '52%', s: 72, c: 'bg-brand-50 text-brand border border-brand/20' },
    { l: '8%', t: '66%', s: 60, c: 'bg-white text-ink border border-line' },
  ];
  return (
    <div className={`relative overflow-hidden rounded-xl ${dark ? 'bg-night-2' : 'bg-mist'} ${height} ${className}`} aria-hidden>
      <div className="absolute inset-0 opacity-70" style={{ backgroundImage: `radial-gradient(${dark ? '#ffffff22' : '#c9cdd2'} 1px, transparent 1px)`, backgroundSize: '18px 18px' }} />
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M18 28 C 35 10, 50 20, 62 14 S 80 50, 78 58 M62 14 C 50 40, 45 40, 40 56" fill="none" stroke={dark ? '#ffffff40' : '#2563eb55'} strokeWidth=".4" strokeDasharray="1.2 1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      {icons.slice(0, 5).map((Icon, i) => (
        <div key={i} className={`absolute flex items-center justify-center rounded-2xl shadow-[0_12px_30px_-12px_rgba(0,0,0,.35)] ${pos[i].c}`} style={{ left: pos[i].l, top: pos[i].t, width: pos[i].s, height: pos[i].s, animation: `float ${6 + i}s ease-in-out ${i * 0.4}s infinite alternate` }}>
          <Icon size={pos[i].s * 0.38} strokeWidth={1.6} />
        </div>
      ))}
      <style>{`@keyframes float{from{transform:translateY(0)}to{transform:translateY(-10px)}}@media(prefers-reduced-motion:reduce){[style*="float"]{animation:none!important}}`}</style>
    </div>
  );
}

export function PageHero({ eyebrow, title, sub, children, cta = true }: { eyebrow?: string; title: string; sub?: string; children?: React.ReactNode; cta?: boolean }) {
  return (
    <section className="container-x pb-16 pt-16 md:pb-24 md:pt-24">
      {eyebrow && <p className="mb-8 text-base text-ink/80">{eyebrow}</p>}
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <h1 className="h-hero max-w-[16ch] md:max-w-[18ch]">{title}</h1>
        <div>
          {sub && <p className="lead max-w-md text-lg">{sub}</p>}
          {cta && (
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-brand btn-lg">Get started</Link>
              <Link href="/login" className="btn btn-outline btn-lg">Sign in</Link>
            </div>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ title = 'Turn your next deal into a bill.' }: { title?: string }) {
  return (
    <section className="bg-night text-white">
      <div className="container-x py-20 md:py-28">
        <Reveal>
          <h2 className="h-section max-w-[14ch] text-white">{title}</h2>
          <p className="mt-5 max-w-md text-white/65">Create an account and add your first deal in minutes. Your first three deals are free — no card required.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-brand btn-lg">Get started</Link>
            <Link href="/login" className="btn btn-lg border border-white/20 text-white hover:bg-white/10">Sign in</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Section({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`container-x py-16 md:py-24 ${className}`}>{children}</section>;
}
