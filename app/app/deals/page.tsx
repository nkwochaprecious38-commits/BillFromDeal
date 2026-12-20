import Link from 'next/link';
import type { Metadata } from 'next';
import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { loadAll } from '@/lib/data';
import { money, shortDate } from '@/lib/finance';
import { Badge, Card, Empty, PageTitle } from '@/components/app/ui';

export const metadata: Metadata = { title: 'Deals' };
export const dynamic = 'force-dynamic';

export default async function Deals() {
  const supabase = await createClient();
  const { deals, invoices, customers } = await loadAll(supabase);
  return (
    <>
      <PageTitle title="Deals" sub="Every contract, with its billing schedule." action={<Link href="/app/deals/new" className="btn btn-brand"><Plus size={16} />New deal</Link>} />
      {deals.length === 0 ? <Empty title="No deals yet" body="Create a deal to generate its invoices automatically." href="/app/deals/new" cta="Create a deal" /> : (
        <Card><div className="overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr><th className="th">Deal</th><th className="th">Customer</th><th className="th">Term</th><th className="th">Billing</th><th className="th">Status</th><th className="th text-right">Value</th><th className="th text-right">Collected</th></tr></thead><tbody>
          {deals.map((d) => {
            const col = invoices.filter((i) => i.deal_id === d.id && i.status === 'paid').reduce((a, i) => a + Number(i.amount), 0);
            return <tr key={d.id} className="hover:bg-mist/50"><td className="td"><Link href={`/app/deals/${d.id}`} className="font-medium hover:underline">{d.name}</Link></td><td className="td">{customers.find((c) => c.id === d.customer_id)?.name ?? '—'}</td><td className="td whitespace-nowrap text-body">{shortDate(d.start_date)} – {shortDate(d.end_date)}</td><td className="td capitalize">{d.billing_frequency.replace('_', '-')}</td><td className="td"><Badge s={d.status} /></td><td className="td text-right">{money(d.total_value, d.currency)}</td><td className="td text-right">{money(col, d.currency)}</td></tr>;
          })}
        </tbody></table></div></Card>
      )}
    </>
  );
}
