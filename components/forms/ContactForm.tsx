'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending'); setErr('');
    const { error } = await createClient().from('bfd_contact_messages').insert({
      name: String(f.get('name')).trim(), email: String(f.get('email')).trim(),
      company: String(f.get('company') || '').trim() || null, message: String(f.get('message')).trim(),
    });
    if (error) { setErr(error.message); setState('error'); } else setState('done');
  }
  if (state === 'done') return <div className="rounded-xl bg-brand-50 p-8"><p className="text-xl tracking-tight">Thanks — message received.</p><p className="mt-2 text-body">We’ll reply to the email you provided.</p></div>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" name="name" required className="field" autoComplete="name" /></div>
        <div><label className="label" htmlFor="c-email">Work email</label><input id="c-email" name="email" type="email" required className="field" autoComplete="email" /></div>
      </div>
      <div><label className="label" htmlFor="c-co">Company (optional)</label><input id="c-co" name="company" className="field" autoComplete="organization" /></div>
      <div><label className="label" htmlFor="c-msg">How can we help?</label><textarea id="c-msg" name="message" required minLength={5} rows={5} className="field" /></div>
      {state === 'error' && <p role="alert" className="text-sm text-red-600">Could not send: {err}</p>}
      <button disabled={state === 'sending'} className="btn btn-brand btn-lg disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
