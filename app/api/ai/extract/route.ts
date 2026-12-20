import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { gemini, GeminiError } from '@/lib/gemini';
import { aiAllowance } from '@/lib/ai-limits';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_BYTES = 8 * 1024 * 1024;
const MIME = ['application/pdf', 'text/plain', 'image/png', 'image/jpeg'];

const Extracted = z.object({
  customer_name: z.string().max(200).nullable().optional(),
  customer_email: z.string().max(320).nullable().optional(),
  deal_name: z.string().max(200).nullable().optional(),
  description: z.string().max(1000).nullable().optional(),
  total_value: z.number().nonnegative().nullable().optional(),
  currency: z.string().length(3).nullable().optional(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  billing_frequency: z.enum(['one_time', 'monthly', 'quarterly', 'annual', 'milestone']).nullable().optional(),
  payment_terms_days: z.number().int().min(0).max(365).nullable().optional(),
});

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    customer_name: { type: 'STRING', nullable: true }, customer_email: { type: 'STRING', nullable: true },
    deal_name: { type: 'STRING', nullable: true }, description: { type: 'STRING', nullable: true },
    total_value: { type: 'NUMBER', nullable: true }, currency: { type: 'STRING', nullable: true },
    start_date: { type: 'STRING', nullable: true }, end_date: { type: 'STRING', nullable: true },
    billing_frequency: { type: 'STRING', enum: ['one_time', 'monthly', 'quarterly', 'annual', 'milestone'], nullable: true },
    payment_terms_days: { type: 'INTEGER', nullable: true },
  },
};

const PROMPT = `You extract commercial terms from a contract or order form for an invoicing tool.
Return ONLY facts stated in the document. If a field is not stated, return null — never guess.
- customer_name: the party being billed (the client/customer), not the vendor.
- total_value: the TOTAL contract value over the whole term as a plain number (no currency symbol). If only a recurring fee is stated, multiply by the number of billing periods in the term.
- currency: ISO 4217 code such as USD.
- start_date / end_date: ISO format YYYY-MM-DD. If only a term length is given with a start date, compute the end date (the day before the anniversary).
- billing_frequency: one of one_time, monthly, quarterly, annual, milestone.
- payment_terms_days: e.g. "Net 30" -> 30.
- deal_name: a short descriptive title. description: one sentence on what is being sold.`;

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });

  const allow = await aiAllowance(supabase, user.id);
  if (!allow.allowed) return NextResponse.json({ error: allow.reason }, { status: 402 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const file = form.get('file');
  const text = String(form.get('text') ?? '').slice(0, 60_000);

  const parts: Parameters<typeof gemini>[0] = [{ text: PROMPT }];
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File is larger than 8 MB.' }, { status: 413 });
    const type = file.type || 'application/octet-stream';
    if (!MIME.includes(type)) return NextResponse.json({ error: 'Unsupported file type. Use PDF, PNG, JPG or plain text.' }, { status: 415 });
    if (type === 'text/plain') parts.push({ text: `CONTRACT TEXT:\n${(await file.text()).slice(0, 60_000)}` });
    else parts.push({ inline_data: { mime_type: type, data: Buffer.from(await file.arrayBuffer()).toString('base64') } });
  }
  if (text.trim()) parts.push({ text: `CONTRACT TEXT:\n${text}` });
  if (parts.length === 1) return NextResponse.json({ error: 'Provide a contract file or some contract text.' }, { status: 400 });

  try {
    const raw = await gemini(parts, { json: SCHEMA, temperature: 0 });
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { return NextResponse.json({ error: 'The AI response could not be read. Please try again.' }, { status: 502 }); }
    const v = Extracted.safeParse(parsed);
    if (!v.success) return NextResponse.json({ error: 'The AI response did not match the expected format. Please try again or enter the deal manually.' }, { status: 502 });
    const data = Object.fromEntries(Object.entries(v.data).filter(([, x]) => x !== null && x !== undefined));
    if (data.end_date && data.start_date && String(data.end_date) < String(data.start_date)) delete data.end_date;
    await supabase.from('bfd_usage_events').insert({ user_id: user.id, kind: 'ai_extract' });
    return NextResponse.json({ data });
  } catch (e) {
    if (e instanceof GeminiError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: 'Unexpected error while reading the contract.' }, { status: 500 });
  }
}
