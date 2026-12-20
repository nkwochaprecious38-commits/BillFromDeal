import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { planInfo } from './plans';
import { startOfMonthISO } from './data';

/** Returns remaining AI allowance for the signed-in user (null = unlimited). */
export async function aiAllowance(supabase: SupabaseClient, userId: string) {
  const { data: profile } = await supabase.from('bfd_profiles').select('plan, plan_status').eq('id', userId).maybeSingle();
  if (profile?.plan_status === 'canceled') return { allowed: false, remaining: 0, limit: 0, reason: 'Your subscription is canceled. Choose a plan to use AI.' };
  const limit = planInfo(profile?.plan).aiLimit;
  const { count } = await supabase.from('bfd_usage_events').select('id', { count: 'exact', head: true }).gte('created_at', startOfMonthISO() + 'T00:00:00Z');
  const used = count ?? 0;
  if (limit === null) return { allowed: true, remaining: null as number | null, limit, reason: '' };
  return { allowed: used < limit, remaining: Math.max(0, limit - used), limit, reason: used >= limit ? `You have used all ${limit} AI actions included this month. Upgrade for more.` : '' };
}
