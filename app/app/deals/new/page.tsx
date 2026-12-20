import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { loadProfile, aiUsageThisMonth } from '@/lib/data';
import { planInfo } from '@/lib/plans';
import { geminiConfigured } from '@/lib/gemini';
import { DealForm } from '@/components/app/DealForm';
import { PageTitle } from '@/components/app/ui';

export const metadata: Metadata = { title: 'New deal' };
export const dynamic = 'force-dynamic';

export default async function NewDeal() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { profile } = await loadProfile(supabase, user!);
  const { data: customers } = await supabase.from('bfd_customers').select('*').order('name');
  const used = await aiUsageThisMonth(supabase);
  const limit = planInfo(profile?.plan).aiLimit;
  return (
    <>
      <PageTitle title="New deal" sub="Enter the terms once. Invoices and revenue schedules are generated for you." />
      <DealForm customers={customers ?? []} currency={profile?.currency ?? 'USD'} aiRemaining={limit === null ? null : Math.max(0, limit - used)} aiConfigured={geminiConfigured()} />
    </>
  );
}
