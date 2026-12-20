import type { SupabaseClient } from '@supabase/supabase-js';
import type { Customer, Deal, Invoice, Profile } from './types';
import { planInfo } from './plans';
import { agingBucket, monthlyValue, revenueSchedule, todayISO, parse, iso, type Aging } from './finance';

export async function loadProfile(supabase: SupabaseClient, user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> }) {
  const { data, error } = await supabase.from('bfd_profiles').select('*').eq('id', user.id).maybeSingle();
  if (error) return { profile: null as Profile | null, error };
  if (data) return { profile: data as Profile, error: null };
  // Account created before the trigger existed — create own profile row (allowed by RLS).
  const { data: created, error: e2 } = await supabase.from('bfd_profiles').insert({ id: user.id, email: user.email, full_name: (user.user_metadata?.full_name as string) || '', company: (user.user_metadata?.company as string) || '' }).select('*').single();
  return { profile: (created as Profile) ?? null, error: e2 };
}

export function startOfMonthISO(d = new Date()) { return iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1))); }

export async function aiUsageThisMonth(supabase: SupabaseClient) {
  const { count } = await supabase.from('bfd_usage_events').select('id', { count: 'exact', head: true }).gte('created_at', startOfMonthISO() + 'T00:00:00Z');
  return count ?? 0;
}

export async function loadAll(supabase: SupabaseClient) {
  const [d, i, c] = await Promise.all([
    supabase.from('bfd_deals').select('*').order('created_at', { ascending: false }),
    supabase.from('bfd_invoices').select('*').order('due_date', { ascending: true }),
    supabase.from('bfd_customers').select('*').order('name'),
  ]);
  return { deals: (d.data ?? []) as Deal[], invoices: (i.data ?? []) as Invoice[], customers: (c.data ?? []) as Customer[], error: d.error || i.error || c.error };
}

export function effectiveStatus(inv: Invoice, today = todayISO()): 'paid' | 'void' | 'draft' | 'sent' | 'overdue' {
  if (inv.status === 'paid' || inv.status === 'void') return inv.status;
  if (agingBucket(inv.due_date, today).overdue && inv.status === 'sent') return 'overdue';
  if (agingBucket(inv.due_date, today).overdue && inv.status === 'draft') return 'overdue';
  return inv.status;
}

export function summarize(deals: Deal[], invoices: Invoice[], today = todayISO()) {
  const billed = invoices.filter((i) => i.status === 'sent' || i.status === 'paid').reduce((s, i) => s + Number(i.amount), 0);
  const collected = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + Number(i.amount), 0);
  const outstanding = invoices.filter((i) => i.status === 'sent' || i.status === 'draft').reduce((s, i) => s + Number(i.amount), 0);
  const overdueList = invoices.filter((i) => (i.status === 'sent' || i.status === 'draft') && agingBucket(i.due_date, today).overdue);
  const overdue = overdueList.reduce((s, i) => s + Number(i.amount), 0);
  const active = deals.filter((d) => d.status === 'active');
  const mrr = active.reduce((s, d) => s + monthlyValue(d), 0);
  const contract = active.reduce((s, d) => s + Number(d.total_value), 0);

  const aging: Record<Aging, number> = { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 };
  overdueList.forEach((i) => { const b = agingBucket(i.due_date, today).bucket; if (b) aging[b] += Number(i.amount); });

  // billed vs collected, last 12 months (by issue month / paid month)
  const now = parse(today);
  const months: { month: string; billed: number; collected: number }[] = [];
  for (let k = 11; k >= 0; k--) {
    const m = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k, 1));
    months.push({ month: iso(m).slice(0, 7), billed: 0, collected: 0 });
  }
  invoices.forEach((i) => {
    if (i.status === 'sent' || i.status === 'paid') { const r = months.find((m) => m.month === i.issue_date.slice(0, 7)); if (r) r.billed += Number(i.amount); }
    if (i.status === 'paid' && i.paid_at) { const r = months.find((m) => m.month === i.paid_at!.slice(0, 7)); if (r) r.collected += Number(i.amount); }
  });

  // recognized revenue per month across deals
  const rec = new Map<string, number>();
  let recognizedToDate = 0; let deferred = 0;
  deals.filter((d) => d.status !== 'cancelled' && d.status !== 'draft').forEach((d) => {
    revenueSchedule(d).forEach((r) => {
      rec.set(r.month, (rec.get(r.month) ?? 0) + r.recognized);
      if (r.month <= today.slice(0, 7)) recognizedToDate += r.recognized;
    });
  });
  deals.filter((d) => d.status !== 'cancelled' && d.status !== 'draft').forEach((d) => { deferred += Number(d.total_value); });
  deferred = Math.max(0, deferred - recognizedToDate);
  const recognizedByMonth = [...rec.entries()].sort().map(([month, recognized]) => ({ month, recognized: Math.round(recognized * 100) / 100 }));

  const byCustomer = new Map<string, number>();
  active.forEach((d) => byCustomer.set(d.customer_id || 'none', (byCustomer.get(d.customer_id || 'none') ?? 0) + Number(d.total_value)));

  return { billed, collected, outstanding, overdue, overdueList, active, mrr, arr: mrr * 12, contract, aging, months, recognizedByMonth, recognizedToDate, deferred, byCustomer };
}

export function planUsage(profile: Profile | null, dealCount: number, aiCount: number) {
  const p = planInfo(profile?.plan);
  return { ...p, status: profile?.plan_status ?? 'trialing', dealCount, aiCount };
}
