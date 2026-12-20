import type { SupabaseClient } from '@supabase/supabase-js';

/** Next n sequential invoice numbers for the signed-in user: INV-0001, INV-0002… */
export async function nextInvoiceNumbers(supabase: SupabaseClient, n: number): Promise<string[]> {
  const { data } = await supabase.from('bfd_invoices').select('number').order('created_at', { ascending: false }).limit(200);
  let max = 0;
  (data ?? []).forEach((r: { number: string }) => { const m = /(\d+)$/.exec(r.number); if (m) max = Math.max(max, parseInt(m[1], 10)); });
  return Array.from({ length: n }, (_, i) => `INV-${String(max + i + 1).padStart(4, '0')}`);
}
