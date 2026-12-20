import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import type { Notification } from '@/lib/types';
import { shortDate } from '@/lib/finance';
import { Card, Empty, PageTitle } from '@/components/app/ui';
import { MarkAllRead } from '@/components/app/Actions';

export const metadata: Metadata = { title: 'Notifications' };
export const dynamic = 'force-dynamic';

export default async function Notifications() {
  const supabase = await createClient();
  const { data } = await supabase.from('bfd_notifications').select('*').order('created_at', { ascending: false }).limit(100);
  const list = (data ?? []) as Notification[]; const unread = list.filter((n) => !n.read).map((n) => n.id);
  return (
    <>
      <PageTitle title="Notifications" sub="New deals, payments and overdue invoices." action={<MarkAllRead ids={unread} />} />
      {list.length === 0 ? <Empty title="You’re all caught up" body="Notifications appear here as things happen." /> : (
        <Card><ul className="divide-y divide-line">{list.map((n) => <li key={n.id} className="flex gap-3 px-5 py-4"><span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-line' : 'bg-brand'}`} /><div><p className={`text-[15px] ${n.read ? 'text-body' : 'font-medium'}`}>{n.title}</p>{n.body && <p className="text-sm text-body">{n.body}</p>}<p className="mt-1 text-xs text-muted">{shortDate(n.created_at)}</p></div></li>)}</ul></Card>
      )}
    </>
  );
}
