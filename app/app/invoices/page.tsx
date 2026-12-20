import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { loadAll, effectiveStatus } from '@/lib/data';
import { money, shortDate } from '@/lib/finance';
import { Badge, Card, Empty, PageTitle } from '@/components/app/ui';
import { CsvButton, InvoiceActions } from '@/components/app/Actions';

export const metadata: Metadata = { title: 'Invoices' };
export const dynamic = 'force-dynamic';

export default async function Invoices({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const supabase = await createClient();
  const { invoices, customers, deals } = await loadAll(supabase);
  const rows = invoices.filter((i) => !status || status === 'all' || effectiveStatus(i) === status);
  const tabs = ['all', 'draft', 'sent', 'overdue', 'paid', 'void'];
  const csv = invoices.map((i) => ({ number: i.number, customer: customers.find((c) => c.id === i.customer_id)?.name ?? '', deal: deals.find((d) => d.id === i.deal_id)?.name ?? '', issue_date: i.issue_date, due_date: i.due_date, period_start: i.period_start, period_end: i.period_end, amount: i.amount, status: effectiveStatus(i), paid_at: i.paid_at }));
  return (
    <>
      <PageTitle title="Invoices" sub="Every invoice across every deal." action={<CsvButton filename="invoices.csv" rows={csv} />} />
      <div className="mb-4 flex flex-wrap gap-2">{tabs.map((t) => { const on = (status ?? 'all') === t; return <Link key={t} href={t === 'all' ? '/app/invoices' : `/app/invoices?status=${t}`} className={`rounded-full px-3.5 py-1.5 text-sm capitalize ${on ? 'bg-ink text-white' : 'border border-line bg-white hover:bg-mist'}`}>{t}</Link>; })}</div>
      {rows.length === 0 ? <Empty title="No invoices here" body={invoices.length ? 'Nothing matches this filter.' : 'Invoices appear here as soon as you create a deal.'} href={invoices.length ? undefined : '/app/deals/new'} cta="Create a deal" /> : (
        <Card><div className="overflow-x-auto"><table className="w-full min-w-[860px]"><thead><tr><th className="th">Number</th><th className="th">Customer</th><th className="th">Deal</th><th className="th">Issued</th><th className="th">Due</th><th className="th">Status</th><th className="th text-right">Amount</th><th className="th" /></tr></thead><tbody>
          {rows.map((i) => <tr key={i.id}><td className="td font-medium">{i.number}</td><td className="td">{customers.find((c) => c.id === i.customer_id)?.name ?? '—'}</td><td className="td"><Link href={`/app/deals/${i.deal_id}`} className="hover:underline">{deals.find((d) => d.id === i.deal_id)?.name ?? '—'}</Link></td><td className="td whitespace-nowrap">{shortDate(i.issue_date)}</td><td className="td whitespace-nowrap">{shortDate(i.due_date)}</td><td className="td"><Badge s={effectiveStatus(i)} /></td><td className="td text-right">{money(i.amount)}</td><td className="td"><InvoiceActions inv={i} /></td></tr>)}
        </tbody></table></div></Card>
      )}
    </>
  );
}
