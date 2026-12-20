import Link from 'next/link';
import type { Metadata } from 'next';
import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { loadAll, loadProfile, summarize, effectiveStatus } from '@/lib/data';
import { money, shortDate } from '@/lib/finance';
import { Badge, Card, Empty, PageTitle, Stat } from '@/components/app/ui';
import { BilledCollected } from '@/components/app/Charts';

export const metadata: Metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { profile } = await loadProfile(supabase, user!);
  const { deals, invoices, customers } = await loadAll(supabase);
  const s = summarize(deals, invoices);
  const cur = profile?.currency ?? 'USD';
  const cname = (id: string | null) => customers.find((c) => c.id === id)?.name ?? '—';

  // Keep notifications in step with overdue invoices (one per invoice, created once).
  if (s.overdueList.length) {
    const { data: existing } = await supabase.from('bfd_notifications').select('title').like('title', '%is overdue');
    const have = new Set((existing ?? []).map((n: { title: string }) => n.title));
    const fresh = s.overdueList.filter((i) => !have.has(`Invoice ${i.number} is overdue`)).slice(0, 10);
    if (fresh.length) await supabase.from('bfd_notifications').insert(fresh.map((i) => ({ user_id: user!.id, title: `Invoice ${i.number} is overdue`, body: `${money(i.amount, cur)} was due ${shortDate(i.due_date)}.` })));
  }

  const upcoming = invoices.filter((i) => i.status !== 'paid' && i.status !== 'void').slice(0, 6);
  return (
    <>
      <PageTitle title={`Welcome${profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}`} sub="Here is where your deals, cash and revenue stand today." action={<Link href="/app/deals/new" className="btn btn-brand"><Plus size={16} />New deal</Link>} />
      {deals.length === 0 ? (
        <Empty title="Create your first deal" body="Enter a deal — or upload a contract and let AI read it — and BillFromDeal will build the invoice schedule and revenue recognition for you." href="/app/deals/new" cta="Create a deal" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Active contract value" value={money(s.contract, cur)} hint={`${s.active.length} active deal${s.active.length === 1 ? '' : 's'}`} />
            <Stat label="MRR" value={money(s.mrr, cur)} hint={`ARR ${money(s.arr, cur)}`} />
            <Stat label="Collected" value={money(s.collected, cur)} hint={`${money(s.billed, cur)} billed`} tone="good" />
            <Stat label="Overdue" value={money(s.overdue, cur)} hint={`${s.overdueList.length} invoice${s.overdueList.length === 1 ? '' : 's'}`} tone={s.overdue > 0 ? 'warn' : undefined} />
          </div>
          <Card title="Billed vs collected · last 12 months"><div className="p-4"><BilledCollected data={s.months} /></div></Card>
          <Card title="Next invoices" action={<Link href="/app/invoices" className="text-sm text-brand hover:underline">View all</Link>}>
            {upcoming.length === 0 ? <p className="p-5 text-sm text-muted">Nothing outstanding.</p> : (
              <div className="overflow-x-auto"><table className="w-full min-w-[560px]"><thead><tr><th className="th">Invoice</th><th className="th">Customer</th><th className="th">Due</th><th className="th">Status</th><th className="th text-right">Amount</th></tr></thead><tbody>
                {upcoming.map((i) => <tr key={i.id}><td className="td"><Link href={`/app/deals/${i.deal_id}`} className="font-medium hover:underline">{i.number}</Link></td><td className="td">{cname(i.customer_id)}</td><td className="td">{shortDate(i.due_date)}</td><td className="td"><Badge s={effectiveStatus(i)} /></td><td className="td text-right">{money(i.amount, cur)}</td></tr>)}
              </tbody></table></div>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
