import Link from 'next/link';
import {
  ArrowUpRight, Briefcase, Building2, Code2, FileSignature, Handshake, Landmark, Laptop, Megaphone, Receipt, Wallet, Coins,
  CalendarClock, FileText, Sparkles, ShieldCheck, Lock, Database, FileCheck2, Layers, Gauge, BadgeDollarSign, PlugZap, Terminal, Bot, Repeat, LineChart, Workflow, ScanText,
} from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import { Art, FinalCta, LinkArrow, SquareArrow, TwoTone } from '@/components/site/ui';
import { FeatureTabs } from '@/components/home/FeatureTabs';
import { Carousel } from '@/components/home/Carousel';
import { ARTICLES } from '@/lib/content/articles';
import { shortDate } from '@/lib/finance';

const BUILT_FOR = [
  { i: Laptop, t: 'SaaS & software' }, { i: Megaphone, t: 'Agencies' }, { i: Briefcase, t: 'Consultants' }, { i: Building2, t: 'Professional services' }, { i: Code2, t: 'Dev shops' },
  { i: Landmark, t: 'Fintech' }, { i: Handshake, t: 'Partnerships' }, { i: FileSignature, t: 'Contract work' }, { i: Wallet, t: 'Subscriptions' }, { i: Receipt, t: 'Project billing' },
];

const WORKFLOWS = [
  { t: 'Deal-driven billing and invoicing', d: 'Turn deal terms into dated, numbered invoices automatically.', href: '/products/billing', icons: [Receipt, Repeat, CalendarClock, FileText, Coins] },
  { t: 'Collections and AI reminders', d: 'Keep invoices moving from sent through payment, with less chasing.', href: '/products/collections', icons: [BadgeDollarSign, Bot, Gauge, Receipt, Coins] },
  { t: 'Ratable revenue recognition', d: 'Know what you have earned with straight-line schedules for every deal.', href: '/products/revenue-recognition', icons: [Layers, CalendarClock, LineChart, Coins, FileCheck2] },
  { t: 'Real-time reporting and insights', d: 'Surface MRR, ARR, billed, collected and aging as they change.', href: '/products/reporting', icons: [LineChart, Gauge, Layers, Coins, Workflow] },
];

const SLIDES = [
  { title: 'Enter a deal once. Every invoice is built for you, to the cent.', tag: 'No re-keying', sub: 'Billing', icon: <Receipt size={28} strokeWidth={1.6} /> },
  { title: 'Upload a contract and review the AI’s draft before anything is saved.', tag: 'AI you control', sub: 'Contract extraction', icon: <ScanText size={28} strokeWidth={1.6} /> },
  { title: 'See what is overdue, for how long, and who to contact — today.', tag: 'Fewer late payments', sub: 'Collections', icon: <BadgeDollarSign size={28} strokeWidth={1.6} /> },
  { title: 'Recognized and deferred revenue that reconciles to the contract.', tag: 'Numbers you can defend', sub: 'Revenue recognition', icon: <LineChart size={28} strokeWidth={1.6} /> },
];

export default function Home() {
  const [feat, ...rest] = ARTICLES;
  return (
    <>
      {/* 1 — Hero */}
      <section className="container-x pt-16 md:pt-20">
        <p className="mb-10 text-base text-ink/85">The deal-to-cash platform</p>
        <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:items-start">
          <h1 className="h-hero max-w-[15ch]">Deals got complex. Your billing shouldn’t.</h1>
          <div className="lg:pt-3">
            <p className="text-lg leading-snug text-ink">Invoices, collections and revenue recognition for every deal you sign — built to keep pace with AI.</p>
            <form action="/signup" className="mt-8 flex items-center rounded-md border border-line bg-white p-1 pl-4 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
              <label htmlFor="hero-email" className="sr-only">Work email</label>
              <input id="hero-email" name="email" type="email" required placeholder="Work email" className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] outline-none placeholder:text-ink/60" />
              <button className="btn btn-brand">Get started</button>
            </form>
            <p className="mt-3 text-[13px] text-muted">Free for your first 3 deals. No card required.</p>
          </div>
        </div>
      </section>

      {/* 2 — Hero illustration: the deal-to-cash pipeline */}
      <section className="container-x mt-14 md:mt-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-mist px-5 py-10 md:px-14 md:py-20">
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#cdd1d6 1px, transparent 1px)', backgroundSize: '20px 20px' }} aria-hidden />
            <ol className="relative grid gap-5 md:grid-cols-4">
              {[
                { i: FileSignature, t: 'Deal signed', d: 'Capture the customer, value, term and billing cadence — by hand or from the contract.', c: 'bg-brand text-white' },
                { i: Receipt, t: 'Invoices scheduled', d: 'Every billing period becomes a numbered, dated invoice that adds up to the cent.', c: 'bg-night text-white' },
                { i: Wallet, t: 'Cash collected', d: 'Track sent, paid and overdue. Draft reminders for anything late.', c: 'bg-amber text-ink' },
                { i: LineChart, t: 'Revenue recognized', d: 'A ratable schedule shows what is earned and what is still deferred.', c: 'bg-white text-ink border border-line' },
              ].map((s, n) => (
                <li key={s.t} className="relative rounded-xl border border-line bg-white p-6 shadow-[0_18px_40px_-26px_rgba(0,0,0,.3)]">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${s.c}`}><s.i size={26} strokeWidth={1.6} /></div>
                  <p className="mt-10 font-mono text-xs text-muted">0{n + 1}</p>
                  <h3 className="mt-1 text-xl tracking-tight">{s.t}</h3>
                  <p className="mt-2 text-[15px] leading-snug text-body">{s.d}</p>
                  {n < 3 && <span className="absolute -right-3.5 top-1/2 z-10 hidden h-7 w-7 items-center justify-center rounded-full bg-ink text-white md:flex"><ArrowUpRight size={14} className="rotate-45" /></span>}
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>

      {/* 3 — Built for */}
      <section className="container-x pt-16 md:pt-24">
        <p className="mb-5 text-lg">Built for businesses that sell on contract</p>
        <div className="grid overflow-hidden rounded-lg border border-line lg:grid-cols-[repeat(5,1fr)_1.3fr]">
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:col-span-5">
            {BUILT_FOR.map((b) => (
              <div key={b.t} className="flex h-28 flex-col justify-between border-b border-r border-line p-4 text-sm md:h-[121px]">
                <b.i size={20} strokeWidth={1.5} className="text-ink/70" />
                <span>{b.t}</span>
              </div>
            ))}
          </div>
          <div className="m-1.5 flex flex-col justify-between rounded-md bg-[#07323f] p-7 text-white lg:row-span-1" style={{ background: 'linear-gradient(160deg,#10224d,#0b1635)' }}>
            <p className="text-white/70">single source of truth for every deal</p>
            <p className="mt-10 text-7xl font-light leading-none tracking-tight">1<span className="ml-1 text-3xl">×</span></p>
          </div>
        </div>
      </section>

      {/* 4 — Pricing that moves */}
      <section className="container-x py-20 md:py-32">
        <Reveal>
          <TwoTone a="Finance and accounting" b="that moves with your pricing." />
          <p className="mb-12 mt-5 text-[15px]">Scale billing without scaling your team.</p>
          <FeatureTabs />
        </Reveal>
      </section>

      {/* 5 — Workflows */}
      <section className="container-x pb-20 md:pb-32">
        <Reveal>
          <TwoTone a="Billing and deal workflows." b="Built on accounting fundamentals." />
          <p className="mb-12 mt-5 max-w-md text-[15px] leading-snug">Automate billing, collections, revenue recognition and reporting with the clarity finance teams need to close with confidence.</p>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-2">
          {WORKFLOWS.map((w, n) => (
            <Reveal key={w.t} delay={n * 60}>
              <Link href={w.href} className="group block h-full rounded-xl bg-mist p-6 transition hover:bg-[#f0f2f5] md:p-8">
                <div className="flex items-start justify-between gap-6">
                  <div><h3 className="h-card max-w-[16ch]">{w.t}</h3><p className="mt-3 max-w-xs text-[15px] leading-snug text-body">{w.d}</p></div>
                  <SquareArrow />
                </div>
                <Art icons={w.icons} className="mt-8 transition group-hover:scale-[1.01]" height="h-[300px] md:h-[380px]" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 6 — Dark AI section */}
      <section className="relative bg-night text-white">
        <svg className="absolute left-1/2 top-0 -translate-x-1/2" width="28" height="14" viewBox="0 0 28 14" aria-hidden><path d="M0 0h28c-6 0-8 2-10 7-1 3-7 3-8 0C8 2 6 0 0 0z" fill="#fff" /></svg>
        <div className="container-x flex flex-col items-center py-24 text-center md:py-36">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand"><Sparkles size={26} strokeWidth={1.6} /></div>
          <h2 className="h-section max-w-[16ch] text-white">AI for the paperwork. Math for the money.</h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/65">Built for specialized financial work, not general-purpose chat. AI reads your contracts and drafts your reminders; deterministic code calculates every invoice, schedule and balance.</p>
          <Link href="/ai" className="btn btn-light btn-lg mt-8">Meet the AI <span aria-hidden>›</span></Link>
          <div className="dotfield mt-24 h-40 w-full md:h-48" aria-hidden />
        </div>
      </section>

      {/* 7 — Introducing */}
      <section className="container-x py-20 md:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 className="h-section max-w-[12ch]">Introducing the deal-to-cash system.</h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-body">One connected foundation for every revenue workflow — giving you and your AI the context to work accurately from signed contract through to recognized revenue.</p>
            <Link href="/ai" className="btn btn-brand btn-lg mt-8">What is BillFromDeal? <span aria-hidden>›</span></Link>
          </Reveal>
          <Reveal delay={80}><Art icons={[FileSignature, Receipt, Wallet, LineChart, Sparkles]} height="h-[320px] md:h-[460px]" /></Reveal>
        </div>
      </section>

      {/* 8 — Works everywhere */}
      <section className="container-x pb-20 md:pb-32">
        <Reveal>
          <h2 className="h-section max-w-[14ch]">Built to work everywhere you work. And your AI.</h2>
          <p className="mb-14 mt-5 max-w-sm text-[15px] leading-snug">Move data in and out, collect through Stripe, and let AI read the paperwork.</p>
        </Reveal>
        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          {[
            { i: [PlugZap, Database, FileText], t: 'Connect the systems you already use', d: 'Collect with Stripe Payment Links and export deals and invoices to CSV for your accounting tools.', l: 'See all integrations', h: '/integrations' },
            { i: [Terminal, Workflow, Layers], t: 'Keep your data portable', d: 'Your records are yours. Export any time, and see which connectors are on the roadmap.', l: 'Explore data & exports', h: '/products/reporting' },
            { i: [Bot, ScanText, Sparkles], t: 'Bring AI to your paperwork', d: 'Gemini-powered contract extraction fills in a deal for you — and you approve every field.', l: 'Explore AI', h: '/ai' },
          ].map((c, n) => (
            <Reveal key={c.t} delay={n * 70}>
              <Art icons={c.i} className="mb-8" height="h-[300px]" />
              <h3 className="text-xl tracking-tight">{c.t}</h3>
              <p className="mb-6 mt-3 max-w-xs text-[15px] leading-snug text-body">{c.d}</p>
              <LinkArrow href={c.h}>{c.l}</LinkArrow>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 9 — Why teams choose */}
      <section className="container-x pb-20 md:pb-32"><Carousel slides={SLIDES} /></section>

      {/* 10 — Security */}
      <section className="container-x pb-20 md:pb-32">
        <div className="rounded-xl bg-night p-8 text-white md:p-12">
          <p className="text-[15px] text-white/60">Security</p>
          <h2 className="h-section mt-16 max-w-[14ch] text-white md:mt-24">Security you can inspect.</h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white">Every table is protected by row-level security, contracts live in private storage, and sessions are handled by Supabase Auth.</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-3 md:max-w-2xl">
            {[[Lock, 'Private by default'], [Database, 'Row-level security'], [ShieldCheck, 'Encrypted in transit']].map(([I, t]) => {
              const Ic = I as typeof Lock; return <div key={t as string} className="flex items-center gap-3 text-sm text-white/80"><Ic size={18} strokeWidth={1.5} />{t as string}</div>;
            })}
          </div>
          <div className="mt-8"><LinkArrow href="/security" dark>Learn more</LinkArrow></div>
        </div>
      </section>

      {/* 11 — Insights */}
      <section className="container-x pb-20 md:pb-32">
        <h2 className="h-section mb-10">Revenue insights.</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <Link href={`/resources/${feat.slug}`} className="group flex min-h-[360px] flex-col justify-end">
            <Art icons={[FileText, Sparkles, Coins]} className="mb-6 flex-1" height="h-[300px]" />
            <p className="text-xs text-muted">{feat.kind} <span className="mx-1">•</span> {shortDate(feat.date).toUpperCase()}</p>
            <p className="mt-3 max-w-lg text-[22px] leading-snug tracking-tight group-hover:underline">{feat.title}</p>
          </Link>
          <div>
            <div className="rounded-t-xl bg-mist p-6 md:p-8">
              <div className="overflow-hidden rounded-md border border-line bg-white">
                {rest.slice(0, 2).map((a, n) => (
                  <Link key={a.slug} href={`/resources/${a.slug}`} className={`flex items-start justify-between gap-4 p-6 hover:bg-mist/70 ${n ? 'border-t border-line' : ''}`}>
                    <div>
                      <p className="text-xs text-muted">{a.kind} <span className="mx-1">•</span> {shortDate(a.date).toUpperCase()}</p>
                      <p className="mt-5 max-w-sm text-lg leading-snug">{a.title}</p>
                    </div>
                    <SquareArrow />
                  </Link>
                ))}
              </div>
            </div>
            <Link href="/resources" className="flex items-center gap-4 rounded-b-xl bg-night px-8 py-4 text-sm font-medium text-white hover:bg-night-2"><ArrowUpRight size={15} /> All resources</Link>
          </div>
        </div>
      </section>

      {/* 12 — Final CTA */}
      <FinalCta title="See your deals become bills." />
    </>
  );
}
