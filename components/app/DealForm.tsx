'use client';
import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUp, Loader2, Sparkles, Info } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { buildInvoiceSchedule, money, shortDate, revenueSchedule, todayISO, type Frequency } from '@/lib/finance';
import { nextInvoiceNumbers } from '@/lib/invoice-number';
import type { Customer } from '@/lib/types';

interface Extracted { customer_name?: string; customer_email?: string; deal_name?: string; description?: string; total_value?: number; currency?: string; start_date?: string; end_date?: string; billing_frequency?: Frequency; payment_terms_days?: number }

export function DealForm({ customers, currency, aiRemaining, aiConfigured }: { customers: Customer[]; currency: string; aiRemaining: number | null; aiConfigured: boolean }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [f, setF] = useState({ customer_id: customers[0]?.id ?? 'new', customer_name: '', customer_email: '', name: '', description: '', total_value: '', currency, start_date: todayISO(), end_date: '', billing_frequency: 'monthly' as Frequency, payment_terms_days: '30' });
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false); const [ai, setAi] = useState(false);
  const [err, setErr] = useState(''); const [note, setNote] = useState('');
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const valid = f.name.trim() && Number(f.total_value) > 0 && f.start_date && f.end_date && f.end_date >= f.start_date && (f.customer_id !== 'new' || f.customer_name.trim());
  const schedule = useMemo(() => {
    if (!(Number(f.total_value) > 0 && f.start_date && f.end_date && f.end_date >= f.start_date)) return [];
    return buildInvoiceSchedule({ name: f.name || 'Deal', total_value: Number(f.total_value), start_date: f.start_date, end_date: f.end_date, billing_frequency: f.billing_frequency, payment_terms_days: Number(f.payment_terms_days) || 0 });
  }, [f]);
  const rev = useMemo(() => (schedule.length ? revenueSchedule({ total_value: Number(f.total_value), start_date: f.start_date, end_date: f.end_date }) : []), [schedule, f.total_value, f.start_date, f.end_date]);

  async function extract() {
    setErr(''); setNote('');
    if (!file && text.trim().length < 20) { setErr('Upload a contract file or paste at least a few lines of contract text.'); return; }
    setAi(true);
    try {
      const fd = new FormData(); if (file) fd.append('file', file); if (text.trim()) fd.append('text', text);
      const res = await fetch('/api/ai/extract', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Extraction failed');
      const x: Extracted = json.data;
      const match = customers.find((c) => c.name.toLowerCase() === (x.customer_name ?? '').toLowerCase());
      setF((p) => ({
        ...p,
        customer_id: match ? match.id : x.customer_name ? 'new' : p.customer_id,
        customer_name: match ? '' : x.customer_name ?? p.customer_name, customer_email: x.customer_email ?? p.customer_email,
        name: x.deal_name ?? p.name, description: x.description ?? p.description,
        total_value: x.total_value != null ? String(x.total_value) : p.total_value, currency: x.currency ?? p.currency,
        start_date: x.start_date ?? p.start_date, end_date: x.end_date ?? p.end_date,
        billing_frequency: x.billing_frequency ?? p.billing_frequency, payment_terms_days: x.payment_terms_days != null ? String(x.payment_terms_days) : p.payment_terms_days,
      }));
      setNote('AI draft loaded. Please check every field below before saving — nothing has been saved yet.');
    } catch (e) { setErr((e as Error).message); } finally { setAi(false); }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!valid || busy) return;
    setBusy(true); setErr('');
    const supabase = createClient();
    try {
      let customerId: string | null = f.customer_id === 'new' ? null : f.customer_id;
      if (!customerId) {
        const { data, error } = await supabase.from('bfd_customers').insert({ name: f.customer_name.trim(), email: f.customer_email.trim() || null }).select('id').single();
        if (error) throw error; customerId = data.id;
      }
      const { data: deal, error: de } = await supabase.from('bfd_deals').insert({
        customer_id: customerId, name: f.name.trim(), description: f.description.trim() || null, total_value: Number(f.total_value), currency: f.currency || 'USD',
        start_date: f.start_date, end_date: f.end_date, billing_frequency: f.billing_frequency, payment_terms_days: Number(f.payment_terms_days) || 0, status: 'active',
      }).select('id').single();
      if (de) throw de;
      const { data: u } = await supabase.auth.getUser();
      if (file && u.user) {
        const path = `${u.user.id}/${deal.id}/${file.name.replace(/[^\w.\-]+/g, '_')}`;
        const up = await supabase.storage.from('bfd-contracts').upload(path, file, { upsert: true });
        if (!up.error) await supabase.from('bfd_deals').update({ contract_path: path }).eq('id', deal.id);
        else setNote(`Deal saved, but the contract upload failed: ${up.error.message}`);
      }
      const numbers = await nextInvoiceNumbers(supabase, schedule.length);
      const { error: ie } = await supabase.from('bfd_invoices').insert(schedule.map((s, i) => ({ ...s, number: numbers[i], deal_id: deal.id, customer_id: customerId, status: 'draft' })));
      if (ie) throw ie;
      await supabase.from('bfd_notifications').insert({ title: `Deal “${f.name.trim()}” created`, body: `${schedule.length} invoice${schedule.length > 1 ? 's' : ''} scheduled totalling ${money(Number(f.total_value), f.currency)}.` });
      router.push(`/app/deals/${deal.id}`); router.refresh();
    } catch (e) { setErr((e as { message?: string }).message || 'Could not save the deal.'); setBusy(false); }
  }

  return (
    <form onSubmit={save} className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="card p-5">
          <div className="mb-4 flex items-center gap-2"><Sparkles size={16} className="text-brand" /><h2 className="font-medium">Fill from a contract with AI <span className="font-normal text-muted">(optional)</span></h2></div>
          {!aiConfigured ? (
            <p className="flex gap-2 rounded-md bg-amber/10 p-3 text-sm text-body"><Info size={16} className="mt-0.5 shrink-0 text-amber" />AI extraction is not configured on this server yet (missing GEMINI_API_KEY). You can still enter the deal manually.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <input ref={fileRef} type="file" accept=".pdf,.txt,.png,.jpg,.jpeg,application/pdf,text/plain,image/png,image/jpeg" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                <button type="button" className="btn btn-outline" onClick={() => fileRef.current?.click()}><FileUp size={16} />{file ? 'Change file' : 'Upload contract'}</button>
                {file && <span className="truncate text-sm text-body">{file.name}</span>}
                <span className="text-xs text-muted">PDF, image or text · max 8 MB</span>
              </div>
              <textarea className="field mt-3" rows={3} placeholder="…or paste contract text here" value={text} onChange={(e) => setText(e.target.value)} />
              <div className="mt-3 flex items-center gap-3">
                <button type="button" onClick={extract} disabled={ai} className="btn btn-dark disabled:opacity-60">{ai ? <><Loader2 size={16} className="animate-spin" />Reading contract…</> : 'Extract terms'}</button>
                {aiRemaining !== null && <span className="text-xs text-muted">{aiRemaining} extraction{aiRemaining === 1 ? '' : 's'} left this month</span>}
              </div>
            </>
          )}
          {note && <p role="status" className="mt-3 rounded-md bg-brand-50 p-3 text-sm text-brand-600">{note}</p>}
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-medium">Customer</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className={f.customer_id === 'new' ? '' : 'sm:col-span-2'}>
              <label className="label" htmlFor="cust">Customer</label>
              <select id="cust" className="field" value={f.customer_id} onChange={(e) => set('customer_id', e.target.value)}>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                <option value="new">+ New customer…</option>
              </select>
            </div>
            {f.customer_id === 'new' && (<>
              <div><label className="label" htmlFor="cn">Customer name</label><input id="cn" className="field" required value={f.customer_name} onChange={(e) => set('customer_name', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="ce">Billing email (optional)</label><input id="ce" type="email" className="field" value={f.customer_email} onChange={(e) => set('customer_email', e.target.value)} /></div>
            </>)}
          </div>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-medium">Deal terms</h2>
          <div><label className="label" htmlFor="dn">Deal name</label><input id="dn" className="field" required value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Website redesign — Acme" /></div>
          <div><label className="label" htmlFor="dd">Description (optional)</label><textarea id="dd" className="field" rows={2} value={f.description} onChange={(e) => set('description', e.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2"><label className="label" htmlFor="tv">Total contract value</label><input id="tv" type="number" min="0.01" step="0.01" required className="field" value={f.total_value} onChange={(e) => set('total_value', e.target.value)} /></div>
            <div><label className="label" htmlFor="cu">Currency</label><input id="cu" maxLength={3} className="field uppercase" value={f.currency} onChange={(e) => set('currency', e.target.value.toUpperCase())} /></div>
            <div><label className="label" htmlFor="sd">Start date</label><input id="sd" type="date" required className="field" value={f.start_date} onChange={(e) => set('start_date', e.target.value)} /></div>
            <div><label className="label" htmlFor="ed">End date</label><input id="ed" type="date" required min={f.start_date} className="field" value={f.end_date} onChange={(e) => set('end_date', e.target.value)} /></div>
            <div><label className="label" htmlFor="pt">Payment terms (days)</label><input id="pt" type="number" min="0" max="365" className="field" value={f.payment_terms_days} onChange={(e) => set('payment_terms_days', e.target.value)} /></div>
            <div className="sm:col-span-3"><label className="label" htmlFor="bf">Billing frequency</label>
              <select id="bf" className="field" value={f.billing_frequency} onChange={(e) => set('billing_frequency', e.target.value)}>
                <option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="annual">Annual</option><option value="one_time">One-time (single invoice)</option><option value="milestone">Milestone (add invoices after saving)</option>
              </select>
            </div>
          </div>
        </section>
        {err && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{err}</p>}
        <button disabled={!valid || busy} className="btn btn-brand btn-lg disabled:opacity-50">{busy ? 'Saving…' : 'Save deal & create invoices'}</button>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="card overflow-hidden">
          <div className="border-b border-line px-5 py-3.5"><h2 className="text-[15px] font-medium">Invoice schedule preview</h2><p className="text-xs text-muted">Calculated live from the terms</p></div>
          {schedule.length === 0 ? <p className="p-5 text-sm text-muted">Enter a value and dates to preview the invoices.</p> : (
            <>
              <ul className="max-h-[360px] divide-y divide-line overflow-y-auto">
                {schedule.map((s, i) => <li key={i} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"><span><span className="block">{shortDate(s.issue_date)}</span><span className="text-xs text-muted">due {shortDate(s.due_date)}</span></span><span className="font-medium">{money(s.amount, f.currency)}</span></li>)}
              </ul>
              <div className="flex justify-between border-t border-line bg-mist px-5 py-3 text-sm"><span>{schedule.length} invoice{schedule.length > 1 ? 's' : ''}</span><span className="font-medium">{money(schedule.reduce((a, s) => a + Math.round(s.amount * 100), 0) / 100, f.currency)}</span></div>
              <p className="border-t border-line px-5 py-3 text-xs text-muted">Revenue will be recognized ratably over {rev.length} month{rev.length > 1 ? 's' : ''}.</p>
            </>
          )}
        </div>
      </aside>
    </form>
  );
}
