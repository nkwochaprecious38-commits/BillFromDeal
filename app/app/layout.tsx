import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { aiUsageThisMonth, loadProfile } from '@/lib/data';
import { planInfo } from '@/lib/plans';
import { Sidebar } from '@/components/app/Sidebar';
import { SetupNotice } from '@/components/app/SetupNotice';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { profile, error } = await loadProfile(supabase, user);
  if (error && !profile) return <SetupNotice message={error.message} email={user.email ?? ''} />;

  const [{ count: dealCount }, { count: unread }, ai] = await Promise.all([
    supabase.from('bfd_deals').select('id', { count: 'exact', head: true }).in('status', ['draft', 'active']),
    supabase.from('bfd_notifications').select('id', { count: 'exact', head: true }).eq('read', false),
    aiUsageThisMonth(supabase),
  ]);
  const p = planInfo(profile?.plan);
  return (
    <div className="min-h-screen bg-[#fafbfc]">
      <Sidebar email={user.email ?? ''} name={profile?.full_name ?? ''} planName={p.name} unread={unread ?? 0} deals={dealCount ?? 0} dealLimit={p.dealLimit} ai={ai} aiLimit={p.aiLimit} />
      <main className="lg:pl-64"><div className="mx-auto max-w-[1180px] px-4 py-8 md:px-8 md:py-10">{children}</div></main>
    </div>
  );
}
