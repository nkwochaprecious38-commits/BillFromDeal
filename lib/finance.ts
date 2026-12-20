// Deterministic finance maths. No AI is involved in any number produced here.
export type Frequency = 'one_time' | 'monthly' | 'quarterly' | 'annual' | 'milestone';

export interface DealLike {
  id?: string;
  name: string;
  total_value: number;
  start_date: string; // yyyy-mm-dd
  end_date: string;
  billing_frequency: Frequency;
  payment_terms_days: number;
}

export interface InvoiceDraft {
  number?: string;
  description: string;
  issue_date: string;
  due_date: string;
  period_start: string;
  period_end: string;
  amount: number;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
export function addMonths(d: Date, n: number) {
  const day = d.getUTCDate();
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate();
  r.setUTCDate(Math.min(day, last));
  return r;
}
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
const isLastDay = (d: Date) => addDays(d, 1).getUTCDate() === 1;
/** Number of whole billing months covered by [a, b] inclusive (a deal Jan 15 – Jan 14 is exactly 12). */
export function monthsBetween(a: Date, b: Date) {
  if (isLastDay(a) && isLastDay(b)) return Math.max(1, (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()));
  let m = 1;
  while (m < 1200 && addDays(addMonths(a, m), -1) < b) m++;
  return m;
}
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const STEP: Record<string, number> = { monthly: 1, quarterly: 3, annual: 12 };

/** Split an amount into n parts in cents so the parts always add up exactly to the total. */
export function splitCents(total: number, n: number): number[] {
  const cents = Math.round(total * 100);
  const base = Math.floor(cents / n);
  const rem = cents - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i < rem ? 1 : 0)) / 100);
}

/** Build the invoice schedule for a deal from its billing terms. */
export function buildInvoiceSchedule(deal: DealLike): InvoiceDraft[] {
  const start = parse(deal.start_date);
  const end = parse(deal.end_date);
  const terms = deal.payment_terms_days;
  const mk = (i: number, n: number, ps: Date, pe: Date, amount: number, label: string): InvoiceDraft => ({
    description: `${deal.name} — ${label}`,
    issue_date: iso(ps),
    due_date: iso(addDays(ps, terms)),
    period_start: iso(ps),
    period_end: iso(pe),
    amount,
  });

  if (deal.billing_frequency === 'one_time' || deal.billing_frequency === 'milestone') {
    return [mk(0, 1, start, end, round2(deal.total_value), deal.billing_frequency === 'milestone' ? 'Milestone 1 of 1' : 'One-time')];
  }
  const step = STEP[deal.billing_frequency];
  const totalMonths = monthsBetween(start, end);
  const n = Math.max(1, Math.ceil(totalMonths / step));
  const amounts = splitCents(deal.total_value, n);
  return amounts.map((amount, i) => {
    const ps = addMonths(start, i * step);
    let pe = addDays(addMonths(start, (i + 1) * step), -1);
    if (pe > end || i === n - 1) pe = end;
    return mk(i, n, ps, pe, amount, `${deal.billing_frequency === 'monthly' ? 'Month' : deal.billing_frequency === 'quarterly' ? 'Quarter' : 'Year'} ${i + 1} of ${n}`);
  });
}

export interface RevRow { month: string; recognized: number; deferred: number; cumulative: number }

/**
 * Straight-line recognition by day across the contract term (ASC 606 ratable over time).
 * Returns one row per month with the amount recognized in that month.
 */
export function revenueSchedule(deal: Pick<DealLike, 'total_value' | 'start_date' | 'end_date'>): RevRow[] {
  const start = parse(deal.start_date);
  const end = parse(deal.end_date);
  const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  const perDay = deal.total_value / days;
  const rows: RevRow[] = [];
  let cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  let cum = 0;
  while (cursor <= end) {
    const mStart = cursor < start ? start : cursor;
    const next = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
    const mEnd = addDays(next, -1) > end ? end : addDays(next, -1);
    const d = Math.round((mEnd.getTime() - mStart.getTime()) / 86400000) + 1;
    const isLast = next > end;
    const rec = isLast ? round2(deal.total_value - cum) : round2(perDay * d);
    cum = round2(cum + rec);
    rows.push({ month: iso(cursor).slice(0, 7), recognized: rec, cumulative: cum, deferred: round2(deal.total_value - cum) });
    cursor = next;
  }
  return rows;
}

export const todayISO = () => iso(new Date());

export type Aging = '0-30' | '31-60' | '61-90' | '90+';
export function agingBucket(due: string, today = todayISO()): { overdue: boolean; days: number; bucket: Aging | null } {
  const days = Math.round((parse(today).getTime() - parse(due).getTime()) / 86400000);
  if (days <= 0) return { overdue: false, days, bucket: null };
  return { overdue: true, days, bucket: days <= 30 ? '0-30' : days <= 60 ? '31-60' : days <= 90 ? '61-90' : '90+' };
}

export function money(n: number | null | undefined, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(n || 0));
}
export const shortDate = (s?: string | null) =>
  s ? new Date(s.length === 10 ? s + 'T00:00:00Z' : s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '—';
export const monthLabel = (ym: string) => new Date(ym + '-01T00:00:00Z').toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });

/** Normalised monthly value of a deal (used for MRR / ARR). */
export function monthlyValue(d: Pick<DealLike, 'total_value' | 'start_date' | 'end_date'>) {
  const m = monthsBetween(parse(d.start_date), parse(d.end_date));
  return d.total_value / m;
}
