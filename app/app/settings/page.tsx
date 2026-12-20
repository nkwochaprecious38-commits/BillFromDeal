import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { loadProfile } from '@/lib/data';
import { Card, PageTitle } from '@/components/app/ui';
import { PasswordForm, SettingsForm } from '@/components/app/Actions';

export const metadata: Metadata = { title: 'Settings' };
export const dynamic = 'force-dynamic';

export default async function Settings() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { profile } = await loadProfile(supabase, user!);
  return (
    <>
      <PageTitle title="Settings" sub="Your profile and account security." />
      <div className="grid max-w-3xl gap-6">
        <Card title="Profile"><div className="p-5"><p className="mb-4 text-sm text-muted">Signed in as {user!.email}</p><SettingsForm profile={{ full_name: profile?.full_name ?? '', company: profile?.company ?? '', currency: profile?.currency ?? 'USD' }} /></div></Card>
        <Card title="Password"><div className="p-5"><PasswordForm /></div></Card>
        <Card title="Session"><div className="flex items-center justify-between p-5"><p className="text-sm text-body">Sign out of BillFromDeal on this device.</p><form action="/auth/signout" method="post"><button className="btn btn-outline">Sign out</button></form></div></Card>
      </div>
    </>
  );
}
