import { NextResponse, type NextRequest } from 'next/server';
import { verifyStripeSignature } from '@/lib/stripe-signature';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Amount (in cents) -> plan. Matches the three Payment Links ($47 / $57 / $97 per month).
const PLAN_BY_AMOUNT: Record<number, 'launch' | 'growth' | 'scale'> = { 4700: 'launch', 5700: 'growth', 9700: 'scale' };

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !url || !key) return NextResponse.json({ error: 'Webhook is not configured.' }, { status: 503 });

  const raw = await req.text();
  if (!verifyStripeSignature(raw, req.headers.get('stripe-signature'), secret)) return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 });

  const event = JSON.parse(raw) as { id: string; type: string; data: { object: Record<string, any> } };
  const admin = createClient(url, key, { auth: { persistSession: false } });
  const o = event.data.object;

  if (event.type === 'checkout.session.completed') {
    if (o.payment_status !== 'paid') return NextResponse.json({ received: true, ignored: 'not paid' });
    const plan = PLAN_BY_AMOUNT[o.amount_total as number];
    const email: string | null = o.customer_details?.email ?? o.customer_email ?? null;
    let userId: string | null = o.client_reference_id ?? null;
    if (userId) { const { data } = await admin.from('bfd_profiles').select('id').eq('id', userId).maybeSingle(); if (!data) userId = null; }
    if (!userId && email) { const { data } = await admin.from('bfd_profiles').select('id').ilike('email', email).maybeSingle(); userId = data?.id ?? null; }

    // Idempotency: the unique stripe_event_id makes replays a no-op.
    const { error: dup } = await admin.from('bfd_payment_events').insert({ stripe_event_id: event.id, user_id: userId, email, plan: plan ?? null, amount_total: o.amount_total, event_type: event.type });
    if (dup) return NextResponse.json({ received: true, duplicate: dup.code === '23505' });
    if (!plan || !userId) return NextResponse.json({ received: true, matched: false });

    await admin.from('bfd_profiles').update({ plan, plan_status: 'active', stripe_customer_id: o.customer ?? null }).eq('id', userId);
    await admin.from('bfd_notifications').insert({ user_id: userId, title: 'Payment confirmed', body: `Your ${plan[0].toUpperCase() + plan.slice(1)} plan is now active.` });
    return NextResponse.json({ received: true, activated: plan });
  }

  if (event.type === 'customer.subscription.deleted' || event.type === 'invoice.payment_failed') {
    const customer = o.customer as string | undefined;
    if (customer) {
      const status = event.type === 'customer.subscription.deleted' ? 'canceled' : 'past_due';
      await admin.from('bfd_profiles').update({ plan_status: status }).eq('stripe_customer_id', customer);
    }
  }
  return NextResponse.json({ received: true });
}
