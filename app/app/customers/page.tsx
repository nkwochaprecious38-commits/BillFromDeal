import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { loadAll } from '@/lib/data';
import { money } from '@/lib/finance';
import { Card, Empty, PageTitle } from '@/components/app/ui';
import { CustomerForm, DeleteCustomer } from '@/components/app/Actions';

export const metadata: Metadata = { title: 'Customers' };
export const dynamic = 'force-dynamic';

export default async function Customers() {
  const supabase = await createClient();
  const { customers, deals, invoices } = await loadAll(supabase);
  return (
    <>
      <PageTitle title="Customers" sub="The people and companies you bill." />
      <CustomerForm />
      {customers.length === 0 ? <Empty title="No customers yet" body="Add a customer above, or create one while entering a deal." /> : (
        <Card><div className="overflow-x-auto"><table className="w-full min-w-[640px]"><thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th text-right">Deals</th><th className="th text-right">Billed</th><th className="th text-right">Outstanding</th><th className="th" /></tr></thead><tbody>
          {customers.map((c) => {
            const inv = invoices.filter((i) => i.customer_id === c.id);
            return <tr key={c.id}><td className="td"><span className="font-medium">{c.name}</span>{c.company && <span className="block text-xs text-muted">{c.company}</span>}</td><td className="td text-body">{c.email ?? '—'}</td><td className="td text-right">{deals.filter((d) => d.customer_id === c.id).length}</td><td className="td text-right">{money(inv.filter((i) => i.status === 'sent' || i.status === 'paid').reduce((a, i) => a + Number(i.amount), 0))}</td><td className="td text-right">{money(inv.filter((i) => i.status === 'sent' || i.status === 'draft').reduce((a, i) => a + Number(i.amount), 0))}</td><td className="td text-right"><DeleteCustomer id={c.id} name={c.name} /></td></tr>;
          })}
        </tbody></table></div></Card>
      )}
    </>
  );
}
