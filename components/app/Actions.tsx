'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Download, Loader2, Mail, Send, Sparkles, Trash2, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { buildInvoiceSchedule, money, round2, type Frequency } from '@/lib/finance';
import { nextInvoiceNumbers } from '@/lib/invoice-number';
import type { Deal, Invoice } from '@/lib/types';

function useRefresh() { const r = useRouter(); const [pending, start] = useTransition(); return { pending, refresh: () => start(() => r.refresh()), router: r }; }

export function InvoiceActions({ inv }: { inv: Pick<Invoice, 'id' | 'status' | 'number' | 'amount'> }) {
  const { refresh, pending } = useRefresh(); const [err, setErr] = useState('');
  async function set(status: Invoice['status']) {
    setErr('');
    const patch: Record<string, unknown> = { status };
    if (status === 'sent') patch.sent_at = new Date().toISOString();
    if (status === 'paid') patch.paid_at = new Date().toISOString();
    const s = createClient();
    const { error } = await s.from('bfd_invoices').update(patch).eq('id', inv.id);
    if (error) { setErr(error.message); return; }
    if (status === 'paid') await s.from('bfd_notifications').insert({ title: `Invoice ${inv.number} paid`, body: `${money(inv.amount)} recorded as collected.` });
    refresh();
  }
  const b = 'rounded-md border border-line px-2.5 py-1 text-xs font-medium hover:bg-mist disabled:opacity-50';
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {inv.status === 'draft' && <button className={b} disabled={pending} onClick={() => set('sent')}>Mark sent</button>}
      {(inv.status === 'draft' || inv.status === 'sent') && <button className={`${b} border-emerald-200 text-emerald-700`} disabled={pending} onClick={() => set('paid')}>Mark paid</button>}
      {inv.status !== 'void' && inv.status !== 'paid' && <button className={`${b} text-muted`} disabled={pending} onClick={() => set('void')}>Void</button>}
      {inv.status === 'paid' && <button className={`${b} text-muted`} disabled={pending} onClick={() => set('sent')}>Undo</button>}
      {err && <span role="alert" className="w-full text-right text-xs text-red-600">{err}</span>}
    </div>
  );
}

export function ReminderButton({ invoiceId, disabled }: { invoiceId: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(''); const [to, setTo] = useState<string | null>(null); const [err, setErr] = useState(''); const [copied, setCopied] = useState(false);
  async function go() {
    setOpen(true); setBusy(true); setErr(''); setDraft('');
    try {
      const res = await fetch('/api/ai/reminder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ invoiceId }) });
      const j = await res.json(); if (!res.ok) throw new Error(j.error || 'Could not draft the reminder.');
      setDraft(j.draft); setTo(j.to);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  const subject = /^Subject:\s*(.*)$/im.exec(draft)?.[1] ?? 'Payment reminder';
  const body = draft.replace(/^Subject:.*\n+/i, '');
  return (
    <>
      <button disabled={disabled} onClick={go} className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs font-medium hover:bg-mist disabled:opacity-50"><Sparkles size={12} className="text-brand" />Draft reminder</button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Reminder draft">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-lg tracking-tight">AI reminder draft</h2><button onClick={() => setOpen(false)} className="icon-btn" aria-label="Close"><X size={16} /></button></div>
            {busy && <p className="flex items-center gap-2 py-8 text-sm text-body"><Loader2 size={16} className="animate-spin" />Drafting…</p>}
            {err && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{err}</p>}
            {draft && (<>
              <textarea className="field" rows={10} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Draft text" />
              <p className="mt-2 text-xs text-muted">AI-generated draft — review and edit before sending.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn btn-outline" onClick={async () => { await navigator.clipboard.writeText(draft); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</button>
                <a className="btn btn-brand" href={`mailto:${to ?? ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}><Mail size={15} />Open in email</a>
              </div>
            </>)}
          </div>
        </div>
      )}
    </>
  );
}

export function DealActions({ deal, invoices }: { deal: Deal; invoices: Invoice[] }) {
  const { refresh, router, pending } = useRefresh(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function status(s: Deal['status']) { const { error } = await createClient().from('bfd_deals').update({ status: s }).eq('id', deal.id); if (error) setErr(error.message); else refresh(); }
  async function regenerate() {
    if (!confirm('Replace all unpaid invoices with a fresh schedule from the current deal terms? Paid invoices are not changed.')) return;
    setBusy(true); setErr('');
    const s = createClient();
    try {
      const paidStarts = new Set(invoices.filter((i) => i.status === 'paid').map((i) => i.period_start));
      const sched = buildInvoiceSchedule({ name: deal.name, total_value: Number(deal.total_value), start_date: deal.start_date, end_date: deal.end_date, billing_frequency: deal.billing_frequency, payment_terms_days: deal.payment_terms_days })
        .filter((x) => !paidStarts.has(x.period_start));
      const paidSum = round2(invoices.filter((i) => i.status === 'paid').reduce((a, i) => a + Number(i.amount), 0));
      const { error: de } = await s.from('bfd_invoices').delete().eq('deal_id', deal.id).in('status', ['draft', 'sent', 'void']);
      if (de) throw de;
      if (sched.length) {
        // Remaining value is split over the remaining periods so the deal still totals its contract value.
        const remaining = Math.max(0, round2(Number(deal.total_value) - paidSum));
        const cents = Math.round(remaining * 100); const base = Math.floor(cents / sched.length); const rem = cents - base * sched.length;
        const nums = await nextInvoiceNumbers(s, sched.length);
        const { error: ie } = await s.from('bfd_invoices').insert(sched.map((x, i) => ({ ...x, amount: (base + (i < rem ? 1 : 0)) / 100, number: nums[i], deal_id: deal.id, customer_id: deal.customer_id, status: 'draft' })));
        if (ie) throw ie;
      }
      refresh();
    } catch (e) { setErr((e as { message?: string }).message ?? 'Failed'); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm(`Delete “${deal.name}” and all of its invoices? This cannot be undone.`)) return;
    const s = createClient();
    if (deal.contract_path) await s.storage.from('bfd-contracts').remove([deal.contract_path]);
    const { error } = await s.from('bfd_deals').delete().eq('id', deal.id);
    if (error) setErr(error.message); else { router.push('/app/deals'); router.refresh(); }
  }
  async function open() {
    if (!deal.contract_path) return;
    const { data, error } = await createClient().storage.from('bfd-contracts').createSignedUrl(deal.contract_path, 120);
    if (error || !data) setErr(error?.message ?? 'Could not open the file.'); else window.open(data.signedUrl, '_blank', 'noopener');
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select aria-label="Deal status" value={deal.status} onChange={(e) => status(e.target.value as Deal['status'])} className="field !h-9 !w-auto" disabled={pending}>
        <option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option><option value="draft">Draft</option>
      </select>
      {deal.contract_path && <button className="btn btn-outline h-9" onClick={open}>View contract</button>}
      {deal.billing_frequency !== 'milestone' && <button className="btn btn-outline h-9" disabled={busy} onClick={regenerate}>{busy ? 'Working…' : 'Regenerate unpaid'}</button>}
      <button className="btn btn-outline h-9 text-red-600" onClick={remove}><Trash2 size={14} />Delete</button>
      {err && <p role="alert" className="w-full text-sm text-red-600">{err}</p>}
    </div>
  );
}

export function AddInvoiceForm({ deal }: { deal: Deal }) {
  const { refresh } = useRefresh(); const [open, setOpen] = useState(false); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(e.currentTarget); const s = createClient();
    const issue = String(f.get('issue_date'));
    const due = new Date(issue + 'T00:00:00Z'); due.setUTCDate(due.getUTCDate() + deal.payment_terms_days);
    const [num] = await nextInvoiceNumbers(s, 1);
    const { error } = await s.from('bfd_invoices').insert({ deal_id: deal.id, customer_id: deal.customer_id, number: num, description: String(f.get('description')), amount: Number(f.get('amount')), issue_date: issue, due_date: due.toISOString().slice(0, 10), period_start: issue, period_end: issue, status: 'draft' });
    setBusy(false); if (error) { setErr(error.message); return; }
    setOpen(false); refresh();
  }
  if (!open) return <button className="btn btn-outline h-9" onClick={() => setOpen(true)}>+ Add invoice</button>;
  return (
    <form onSubmit={submit} className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_140px_150px_auto] sm:items-end">
      <div><label className="label" htmlFor="ai-d">Description</label><input id="ai-d" name="description" required className="field" placeholder="Milestone — design sign-off" /></div>
      <div><label className="label" htmlFor="ai-a">Amount</label><input id="ai-a" name="amount" type="number" min="0.01" step="0.01" required className="field" /></div>
      <div><label className="label" htmlFor="ai-i">Issue date</label><input id="ai-i" name="issue_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="field" /></div>
      <div className="flex gap-2"><button disabled={busy} className="btn btn-brand">{busy ? '…' : 'Add'}</button><button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button></div>
      {err && <p role="alert" className="text-sm text-red-600 sm:col-span-4">{err}</p>}
    </form>
  );
}

export function CustomerForm() {
  const { refresh } = useRefresh(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setBusy(true); setErr('');
    const f = new FormData(form);
    const { error } = await createClient().from('bfd_customers').insert({ name: String(f.get('name')).trim(), email: String(f.get('email')).trim() || null, company: String(f.get('company')).trim() || null });
    setBusy(false); if (error) { setErr(error.message); return; }
    form.reset(); refresh();
  }
  return (
    <form onSubmit={submit} className="card mb-6 grid gap-3 p-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
      <div><label className="label" htmlFor="cf-n">Name</label><input id="cf-n" name="name" required className="field" /></div>
      <div><label className="label" htmlFor="cf-e">Email</label><input id="cf-e" name="email" type="email" className="field" /></div>
      <div><label className="label" htmlFor="cf-c">Company</label><input id="cf-c" name="company" className="field" /></div>
      <button disabled={busy} className="btn btn-brand">{busy ? 'Adding…' : 'Add customer'}</button>
      {err && <p role="alert" className="text-sm text-red-600 md:col-span-4">{err}</p>}
    </form>
  );
}

export function DeleteCustomer({ id, name }: { id: string; name: string }) {
  const { refresh } = useRefresh();
  return <button className="text-xs text-muted hover:text-red-600" aria-label={`Delete ${name}`} onClick={async () => { if (!confirm(`Delete ${name}? Their deals and invoices stay, but are no longer linked to a customer.`)) return; const { error } = await createClient().from('bfd_customers').delete().eq('id', id); if (error) alert(error.message); else refresh(); }}><Trash2 size={14} /></button>;
}

export function MarkAllRead({ ids }: { ids: string[] }) {
  const { refresh, pending } = useRefresh();
  return <button disabled={!ids.length || pending} className="btn btn-outline h-9 disabled:opacity-50" onClick={async () => { await createClient().from('bfd_notifications').update({ read: true }).in('id', ids); refresh(); }}><Check size={14} />Mark all read</button>;
}

export function CsvButton({ filename, rows, label = 'Export CSV' }: { filename: string; rows: Record<string, string | number | null>[]; label?: string }) {
  function dl() {
    if (!rows.length) return;
    const cols = Object.keys(rows[0]);
    const esc = (v: unknown) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = filename; a.click(); URL.revokeObjectURL(a.href);
  }
  return <button disabled={!rows.length} onClick={dl} className="btn btn-outline h-9 disabled:opacity-50"><Download size={14} />{label}</button>;
}

export function SettingsForm({ profile }: { profile: { full_name: string; company: string; currency: string } }) {
  const { refresh } = useRefresh(); const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg(''); setErr('');
    const f = new FormData(e.currentTarget); const s = createClient(); const { data: u } = await s.auth.getUser();
    const { error } = await s.from('bfd_profiles').update({ full_name: String(f.get('full_name')).trim(), company: String(f.get('company')).trim(), currency: String(f.get('currency')).toUpperCase().slice(0, 3) || 'USD' }).eq('id', u.user!.id);
    setBusy(false); if (error) setErr(error.message); else { setMsg('Saved.'); refresh(); }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="s-n">Full name</label><input id="s-n" name="full_name" defaultValue={profile.full_name} className="field" /></div>
      <div><label className="label" htmlFor="s-c">Company</label><input id="s-c" name="company" defaultValue={profile.company} className="field" /></div>
      <div><label className="label" htmlFor="s-cu">Default currency</label><input id="s-cu" name="currency" maxLength={3} defaultValue={profile.currency} className="field uppercase" /></div>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}{msg && <p role="status" className="text-sm text-emerald-700">{msg}</p>}
      <button disabled={busy} className="btn btn-brand">{busy ? 'Saving…' : 'Save changes'}</button>
    </form>
  );
}

export function PasswordForm() {
  const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setBusy(true); setMsg(''); setErr('');
    const f = new FormData(form); const pw = String(f.get('password'));
    if (pw !== String(f.get('confirm'))) { setErr('Passwords do not match.'); setBusy(false); return; }
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(false); if (error) setErr(error.message); else { setMsg('Password updated.'); form.reset(); }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="p-n">New password</label><input id="p-n" name="password" type="password" minLength={8} required autoComplete="new-password" className="field" /></div>
      <div><label className="label" htmlFor="p-c">Confirm</label><input id="p-c" name="confirm" type="password" minLength={8} required autoComplete="new-password" className="field" /></div>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}{msg && <p role="status" className="text-sm text-emerald-700">{msg}</p>}
      <button disabled={busy} className="btn btn-dark">{busy ? 'Updating…' : 'Update password'}</button>
    </form>
  );
}
