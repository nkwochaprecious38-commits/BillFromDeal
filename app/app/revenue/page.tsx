import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { loadAll, summarize } from '@/lib/data';
import { money, revenueSchedule, todayISO } from '@/lib/finance';
import { Card, Empty, PageTitle, Stat } from '@/components/app/ui';
import { RecognizedChart } from '@/components/app/Charts';

export const metadata: Metadata = { title: 'Revenue' };
export const dynamic = 'force-dynamic';

export default async function Revenue() {
  const supabase = await createClient();
  const { deals, invoices, customers } = await loadAll(supabase);
  const s = summarize(deals, invoices);
  const live = deals.filter((d) => d.status === 'active' || d.status === 'completed');
  const m = todayISO().slice(0, 7);
  return (
    <>
      <PageTitle title="Revenue recognition" sub="Straight-line (ratable) recognition across each contract term. Confirm treatment with your accountant." />
      {live.length === 0 ? <Empty title="No revenue to recognize yet" body="Create an active deal to see its recognition schedule." href="/app/deals/new" cta="Create a deal" /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Recognized to date" value={money(s.recognizedToDate)} tone="good" />
            <Stat label="Deferred balance" value={money(s.deferred)} />
            <Stat label="Billed to date" value={money(s.billed)} hint="Invoices marked sent or paid" />
          </div>
          <Card title="Recognized revenue by month"><div className="p-4"><RecognizedChart data={s.recognizedByMonth} /></div></Card>
          <Card title="By deal"><div className="overflow-x-auto"><table className="w-full min-w-[700px]"><thead><tr><th className="th">Deal</th><th className="th">Customer</th><th className="th text-right">Value</th><th className="th text-right">Recognized</th><th className="th text-right">Deferred</th><th className="th text-right">Billed</th></tr></thead><tbody>
            {live.map((d) => {
              const rec = revenueSchedule(d).filter((r) => r.month <= m).reduce((a, r) => a + r.recognized, 0);
              const billed = invoices.filter((i) => i.deal_id === d.id && (i.status === 'sent' || i.status === 'paid')).reduce((a, i) => a + Number(i.amount), 0);
              return <tr key={d.id}><td className="td"><Link href={`/app/deals/${d.id}`} className="font-medium hover:underline">{d.name}</Link></td><td className="td">{customers.find((c) => c.id === d.customer_id)?.name ?? '—'}</td><td className="td text-right">{money(d.total_value, d.currency)}</td><td className="td text-right">{money(rec, d.currency)}</td><td className="td text-right">{money(Number(d.total_value) - rec, d.currency)}</td><td className="td text-right">{money(billed, d.currency)}</td></tr>;
            })}
          </tbody></table></div></Card>
        </div>
      )}
    </>
  );
}
