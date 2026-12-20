import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import type { Deal, Invoice } from '@/lib/types';
import { effectiveStatus } from '@/lib/data';
import { money, monthLabel, revenueSchedule, shortDate, todayISO } from '@/lib/finance';
import { Badge, Card, PageTitle, Stat } from '@/components/app/ui';
import { AddInvoiceForm, DealActions, InvoiceActions } from '@/components/app/Actions';
import { RecognizedChart } from '@/components/app/Charts';

export const metadata: Metadata = { title: 'Deal' };
export const dynamic = 'force-dynamic';

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: deal } = await supabase.from('bfd_deals').select('*, customer:bfd_customers(name, email)').eq('id', id).maybeSingle();
  if (!deal) notFound();
  const { data: inv } = await supabase.from('bfd_invoices').select('*').eq('deal_id', id).order('issue_date');
  const invoices = (inv ?? []) as Invoice[]; const d = deal as Deal & { customer: { name: string; email: string | null } | null };
  const billed = invoices.filter((i) => i.status === 'sent' || i.status === 'paid').reduce((a, i) => a + Number(i.amount), 0);
  const collected = invoices.filter((i) => i.status === 'paid').reduce((a, i) => a + Number(i.amount), 0);
  const scheduled = invoices.filter((i) => i.status !== 'void').reduce((a, i) => a + Number(i.amount), 0);
  const rev = revenueSchedule(d); const thisMonth = todayISO().slice(0, 7);
  const recognizedToDate = rev.filter((r) => r.month <= thisMonth).reduce((a, r) => a + r.recognized, 0);
  return (
    <>
      <Link href="/app/deals" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft size={14} />All deals</Link>
      <PageTitle title={d.name} sub={`${d.customer?.name ?? 'No customer'} · ${shortDate(d.start_date)} – ${shortDate(d.end_date)} · ${d.billing_frequency.replace('_', '-')} · Net ${d.payment_terms_days}`} action={<Badge s={d.status} />} />
      {d.description && <p className="-mt-4 mb-6 max-w-2xl text-[15px] text-body">{d.description}</p>}
      <div className="mb-6"><DealActions deal={d} invoices={invoices} /></div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Contract value" value={money(d.total_value, d.currency)} />
        <Stat label="Billed" value={money(billed, d.currency)} hint={`${money(scheduled, d.currency)} scheduled`} />
        <Stat label="Collected" value={money(collected, d.currency)} tone="good" />
        <Stat label="Recognized to date" value={money(recognizedToDate, d.currency)} hint={`${money(Number(d.total_value) - recognizedToDate, d.currency)} deferred`} />
      </div>
      <div className="space-y-6">
        <Card title={`Invoices (${invoices.length})`} action={d.billing_frequency === 'milestone' ? <AddInvoiceForm deal={d} /> : undefined}>
          {invoices.length === 0 ? <p className="p-5 text-sm text-muted">No invoices yet.{d.billing_frequency === 'milestone' ? ' Add one per milestone.' : ''}</p> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[720px]"><thead><tr><th className="th">Number</th><th className="th">Period</th><th className="th">Due</th><th className="th">Status</th><th className="th text-right">Amount</th><th className="th" /></tr></thead><tbody>
              {invoices.map((i) => <tr key={i.id}><td className="td font-medium">{i.number}</td><td className="td whitespace-nowrap text-body">{shortDate(i.period_start)} – {shortDate(i.period_end)}</td><td className="td">{shortDate(i.due_date)}</td><td className="td"><Badge s={effectiveStatus(i)} /></td><td className="td text-right">{money(i.amount, d.currency)}</td><td className="td"><InvoiceActions inv={i} /></td></tr>)}
            </tbody></table></div>
          )}
        </Card>
        <Card title="Revenue recognition schedule" action={<span className="text-xs text-muted">Straight-line by day</span>}>
          <div className="p-4"><RecognizedChart data={rev.map((r) => ({ month: r.month, recognized: r.recognized }))} /></div>
          <div className="max-h-80 overflow-auto border-t border-line"><table className="w-full"><thead className="sticky top-0 bg-white"><tr><th className="th">Month</th><th className="th text-right">Recognized</th><th className="th text-right">Cumulative</th><th className="th text-right">Deferred</th></tr></thead><tbody>
            {rev.map((r) => <tr key={r.month} className={r.month === thisMonth ? 'bg-brand-50/50' : ''}><td className="td">{monthLabel(r.month)}</td><td className="td text-right">{money(r.recognized, d.currency)}</td><td className="td text-right">{money(r.cumulative, d.currency)}</td><td className="td text-right">{money(r.deferred, d.currency)}</td></tr>)}
          </tbody></table></div>
        </Card>
      </div>
    </>
  );
}
