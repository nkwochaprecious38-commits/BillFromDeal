import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { gemini, GeminiError } from '@/lib/gemini';
import { aiAllowance } from '@/lib/ai-limits';
import { agingBucket, money, shortDate } from '@/lib/finance';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });

  const body = await req.json().catch(() => null) as { invoiceId?: string } | null;
  if (!body?.invoiceId) return NextResponse.json({ error: 'invoiceId is required.' }, { status: 400 });

  // RLS guarantees this only returns the caller's own invoice.
  const { data: inv } = await supabase.from('bfd_invoices').select('*, customer:bfd_customers(name, email), deal:bfd_deals(name, currency)').eq('id', body.invoiceId).maybeSingle();
  if (!inv) return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
  if (inv.status === 'paid' || inv.status === 'void') return NextResponse.json({ error: 'That invoice does not need a reminder.' }, { status: 409 });

  const allow = await aiAllowance(supabase, user.id);
  if (!allow.allowed) return NextResponse.json({ error: allow.reason }, { status: 402 });

  const [{ data: profile }] = await Promise.all([supabase.from('bfd_profiles').select('full_name, company').eq('id', user.id).maybeSingle()]);
  const a = agingBucket(inv.due_date);
  const cur = inv.deal?.currency || 'USD';
  const prompt = `Write a short, professional payment reminder email.
Facts (use exactly, do not invent anything else):
- Customer: ${inv.customer?.name ?? 'the customer'}
- Invoice number: ${inv.number}
- Amount: ${money(inv.amount, cur)}
- Due date: ${shortDate(inv.due_date)}
- ${a.overdue ? `Days overdue: ${a.days}` : `Not yet overdue (due in ${-a.days} days)`}
- Sender: ${profile?.full_name || 'the accounts team'}${profile?.company ? `, ${profile.company}` : ''}
Tone: ${a.days > 60 ? 'firm but courteous' : a.days > 30 ? 'polite and direct' : 'friendly and light'}.
Format: a "Subject:" line, a blank line, then the body. Do not use bracketed placeholders. Do not mention late fees or legal action.`;

  try {
    const text = await gemini([{ text: prompt }], { temperature: 0.4 });
    await supabase.from('bfd_usage_events').insert({ user_id: user.id, kind: 'ai_reminder' });
    return NextResponse.json({ draft: text.trim(), to: inv.customer?.email ?? null });
  } catch (e) {
    if (e instanceof GeminiError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: 'Unexpected error while drafting.' }, { status: 500 });
  }
}
