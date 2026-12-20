import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { loadAll, summarize } from '@/lib/data';
import { agingBucket, money, shortDate } from '@/lib/finance';
import { Card, Empty, PageTitle, Stat } from '@/components/app/ui';
import { AgingChart } from '@/components/app/Charts';
import { InvoiceActions, ReminderButton } from '@/components/app/Actions';
import { geminiConfigured } from '@/lib/gemini';

export const metadata: Metadata = { title: 'Collections' };
export const dynamic = 'force-dynamic';

export default async function Collections() {
  const supabase = await createClient();
  const { deals, invoices, customers } = await loadAll(supabase);
  const s = summarize(deals, invoices);
  const ai = geminiConfigured();
  const dueSoon = invoices.filter((i) => (i.status === 'sent' || i.status === 'draft') && !agingBucket(i.due_date).overdue).sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, 8);
  const over = [...s.overdueList].sort((a, b) => a.due_date.localeCompare(b.due_date));
  return (
    <>
      <PageTitle title="Collections" sub="What is owed, what is late, and who to contact." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Outstanding" value={money(s.outstanding)} />
        <Stat label="Overdue" value={money(s.overdue)} tone={s.overdue ? 'warn' : undefined} hint={`${over.length} invoice${over.length === 1 ? '' : 's'}`} />
        <Stat label="Collected" value={money(s.collected)} tone="good" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card title="Aging of overdue balances"><div className="p-4"><AgingChart data={(Object.keys(s.aging) as (keyof typeof s.aging)[]).map((k) => ({ bucket: `${k} days`, amount: s.aging[k] }))} /></div></Card>
        <Card title="Due soon">
          {dueSoon.length === 0 ? <p className="p-5 text-sm text-muted">No upcoming invoices.</p> : <ul className="divide-y divide-line">{dueSoon.map((i) => <li key={i.id} className="flex items-center justify-between px-5 py-3 text-sm"><span><Link href={`/app/deals/${i.deal_id}`} className="font-medium hover:underline">{i.number}</Link><span className="block text-xs text-muted">{customers.find((c) => c.id === i.customer_id)?.name ?? '—'} · due {shortDate(i.due_date)}</span></span><span>{money(i.amount)}</span></li>)}</ul>}
        </Card>
      </div>
      <h2 className="mb-3 mt-8 text-lg tracking-tight">Overdue invoices</h2>
      {over.length === 0 ? <Empty title="Nothing is overdue" body="Every invoice is current. Nicely done." /> : (
        <Card><div className="overflow-x-auto"><table className="w-full min-w-[820px]"><thead><tr><th className="th">Invoice</th><th className="th">Customer</th><th className="th">Due</th><th className="th text-right">Days late</th><th className="th text-right">Amount</th><th className="th text-right">Actions</th></tr></thead><tbody>
          {over.map((i) => <tr key={i.id}><td className="td font-medium">{i.number}</td><td className="td">{customers.find((c) => c.id === i.customer_id)?.name ?? '—'}</td><td className="td">{shortDate(i.due_date)}</td><td className="td text-right text-red-600">{agingBucket(i.due_date).days}</td><td className="td text-right">{money(i.amount)}</td><td className="td"><div className="flex flex-col items-end gap-2"><ReminderButton invoiceId={i.id} disabled={!ai} /><InvoiceActions inv={i} /></div></td></tr>)}
        </tbody></table></div>
        {!ai && <p className="border-t border-line px-5 py-3 text-xs text-muted">AI reminders need GEMINI_API_KEY to be configured on the server.</p>}</Card>
      )}
    </>
  );
}
