import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { loadAll, summarize, effectiveStatus } from '@/lib/data';
import { money, revenueSchedule } from '@/lib/finance';
import { Card, PageTitle, Stat } from '@/components/app/ui';
import { AgingChart, BilledCollected, RecognizedChart } from '@/components/app/Charts';
import { CsvButton } from '@/components/app/Actions';

export const metadata: Metadata = { title: 'Reports' };
export const dynamic = 'force-dynamic';

export default async function Reports() {
  const supabase = await createClient();
  const { deals, invoices, customers } = await loadAll(supabase);
  const s = summarize(deals, invoices);
  const top = [...s.byCustomer.entries()].map(([id, v]) => ({ name: customers.find((c) => c.id === id)?.name ?? 'No customer', v })).sort((a, b) => b.v - a.v).slice(0, 5);
  const dealsCsv = deals.map((d) => ({ name: d.name, customer: customers.find((c) => c.id === d.customer_id)?.name ?? '', status: d.status, billing_frequency: d.billing_frequency, start_date: d.start_date, end_date: d.end_date, payment_terms_days: d.payment_terms_days, currency: d.currency, total_value: d.total_value }));
  const invCsv = invoices.map((i) => ({ number: i.number, customer: customers.find((c) => c.id === i.customer_id)?.name ?? '', deal: deals.find((d) => d.id === i.deal_id)?.name ?? '', issue_date: i.issue_date, due_date: i.due_date, amount: i.amount, status: effectiveStatus(i), paid_at: i.paid_at }));
  const revCsv = deals.filter((d) => d.status !== 'cancelled').flatMap((d) => revenueSchedule(d).map((r) => ({ deal: d.name, month: r.month, recognized: r.recognized, cumulative: r.cumulative, deferred: r.deferred })));
  return (
    <>
      <PageTitle title="Reports" sub="The numbers behind your deals, exportable any time." action={<div className="flex flex-wrap gap-2"><CsvButton filename="deals.csv" rows={dealsCsv} label="Deals" /><CsvButton filename="invoices.csv" rows={invCsv} label="Invoices" /><CsvButton filename="revenue-schedule.csv" rows={revCsv} label="Revenue" /></div>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="MRR" value={money(s.mrr)} /><Stat label="ARR" value={money(s.arr)} /><Stat label="Active deals" value={String(s.active.length)} /><Stat label="Outstanding" value={money(s.outstanding)} hint={`${money(s.overdue)} overdue`} tone={s.overdue ? 'warn' : undefined} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Billed vs collected"><div className="p-4"><BilledCollected data={s.months} /></div></Card>
        <Card title="Recognized revenue"><div className="p-4"><RecognizedChart data={s.recognizedByMonth} /></div></Card>
        <Card title="AR aging"><div className="p-4"><AgingChart data={(Object.keys(s.aging) as (keyof typeof s.aging)[]).map((k) => ({ bucket: `${k} days`, amount: s.aging[k] }))} /></div></Card>
        <Card title="Top customers by active contract value">{top.length === 0 ? <p className="p-5 text-sm text-muted">No active deals yet.</p> : <ul className="divide-y divide-line">{top.map((t, i) => <li key={t.name} className="flex items-center justify-between px-5 py-3.5 text-sm"><span><span className="mr-3 font-mono text-xs text-muted">0{i + 1}</span>{t.name}</span><span className="font-medium">{money(t.v)}</span></li>)}</ul>}</Card>
      </div>
    </>
  );
}
