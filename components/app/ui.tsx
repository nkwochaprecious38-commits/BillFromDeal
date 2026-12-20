import Link from 'next/link';

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl tracking-tight md:text-4xl">{title}</h1>{sub && <p className="mt-1.5 text-[15px] text-body">{sub}</p>}</div>
      {action}
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: 'warn' | 'good' }) {
  return (
    <div className="card p-5">
      <p className="text-[13px] text-muted">{label}</p>
      <p className={`mt-2 text-[28px] font-light leading-none tracking-tight ${tone === 'warn' ? 'text-red-600' : tone === 'good' ? 'text-emerald-600' : ''}`}>{value}</p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </div>
  );
}

const TONES: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700', sent: 'bg-blue-50 text-blue-700', draft: 'bg-slate-100 text-slate-600', overdue: 'bg-red-50 text-red-700', void: 'bg-slate-100 text-slate-400 line-through',
  active: 'bg-emerald-50 text-emerald-700', completed: 'bg-slate-100 text-slate-600', cancelled: 'bg-slate-100 text-slate-400',
};
export function Badge({ s }: { s: string }) { return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${TONES[s] ?? 'bg-slate-100 text-slate-600'}`}>{s.replace('_', '-')}</span>; }

export function Empty({ title, body, href, cta }: { title: string; body: string; href?: string; cta?: string }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <p className="text-lg tracking-tight">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-body">{body}</p>
      {href && <Link href={href} className="btn btn-brand mt-6">{cta}</Link>}
    </div>
  );
}

export function Card({ title, action, children, className = '' }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {title && <div className="flex items-center justify-between border-b border-line px-5 py-3.5"><h2 className="text-[15px] font-medium">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}
