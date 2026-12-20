'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { safeNext } from '@/lib/safe-next';

function Err({ m }: { m: string }) { return m ? <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{m}</p> : null; }

export function LoginForm() {
  const router = useRouter(); const sp = useSearchParams();
  const [err, setErr] = useState(sp.get('error') || ''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    const { error } = await createClient().auth.signInWithPassword({ email: String(f.get('email')).trim(), password: String(f.get('password')) });
    if (error) { setErr(error.message); setBusy(false); return; }
    router.replace(safeNext(sp.get('next'))); router.refresh();
  }
  return (
    <>
      <h1 className="text-4xl font-normal tracking-tight">Sign in</h1>
      <p className="mb-8 mt-2 text-body">Welcome back. Pick up where you left off.</p>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
        <div><div className="flex justify-between"><label className="label" htmlFor="password">Password</label><Link href="/forgot-password" className="text-[13px] text-brand hover:underline">Forgot password?</Link></div><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
        <Err m={err} />
        <button disabled={busy} className="btn btn-brand btn-lg w-full disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-sm text-body">New to BillFromDeal? <Link href="/signup" className="font-medium text-brand hover:underline">Get started</Link></p>
    </>
  );
}

export function SignupForm() {
  const router = useRouter(); const sp = useSearchParams();
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [sent, setSent] = useState('');
  const plan = sp.get('plan');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    const next = plan ? `/app/billing?plan=${encodeURIComponent(plan)}` : '/app';
    const email = String(f.get('email')).trim();
    const { data, error } = await createClient().auth.signUp({
      email, password: String(f.get('password')),
      options: { data: { full_name: String(f.get('name')).trim(), company: String(f.get('company')).trim() }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) { setErr(error.message); setBusy(false); return; }
    if (data.session) { router.replace(next); router.refresh(); return; }
    // Supabase returns an obfuscated user with no identities when the email is already registered.
    if (data.user && data.user.identities && data.user.identities.length === 0) { setErr('An account with this email already exists. Try signing in.'); setBusy(false); return; }
    setSent(email); setBusy(false);
  }
  if (sent) return (<><h1 className="text-4xl font-normal tracking-tight">Check your email</h1><p className="mt-3 text-body">We sent a confirmation link to <strong>{sent}</strong>. Open it to activate your account, then sign in.</p><Link href="/login" className="btn btn-outline btn-lg mt-8">Go to sign in</Link></>);
  return (
    <>
      <h1 className="text-4xl font-normal tracking-tight">Get started</h1>
      <p className="mb-8 mt-2 text-body">Create your account. Your first 3 deals are free — no card required.</p>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" className="field" /></div>
          <div><label className="label" htmlFor="company">Company</label><input id="company" name="company" autoComplete="organization" className="field" /></div>
        </div>
        <div><label className="label" htmlFor="email">Work email</label><input id="email" name="email" type="email" required defaultValue={sp.get('email') || ''} autoComplete="email" className="field" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" /><p className="mt-1 text-xs text-muted">At least 8 characters.</p></div>
        <Err m={err} />
        <button disabled={busy} className="btn btn-brand btn-lg w-full disabled:opacity-60">{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-sm text-body">Already have an account? <Link href="/login" className="font-medium text-brand hover:underline">Sign in</Link></p>
      <p className="mt-4 text-xs text-muted">By continuing you agree to the <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
    </>
  );
}

export function ForgotForm() {
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
    setBusy(false);
    if (error) setErr(error.message); else setDone(true);
  }
  if (done) return (<><h1 className="text-4xl font-normal tracking-tight">Check your email</h1><p className="mt-3 text-body">If an account exists for that address, a reset link is on its way.</p><Link href="/login" className="btn btn-outline btn-lg mt-8">Back to sign in</Link></>);
  return (
    <>
      <h1 className="text-4xl font-normal tracking-tight">Reset password</h1>
      <p className="mb-8 mt-2 text-body">Enter your email and we’ll send you a reset link.</p>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="field" /></div>
        <Err m={err} />
        <button disabled={busy} className="btn btn-brand btn-lg w-full disabled:opacity-60">{busy ? 'Sending…' : 'Send reset link'}</button>
      </form>
      <p className="mt-6 text-sm"><Link href="/login" className="text-brand hover:underline">← Back to sign in</Link></p>
    </>
  );
}

export function ResetForm() {
  const router = useRouter(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    const pw = String(f.get('password'));
    if (pw !== String(f.get('confirm'))) { setErr('Passwords do not match.'); setBusy(false); return; }
    const { error } = await createClient().auth.updateUser({ password: pw });
    if (error) { setErr(error.message); setBusy(false); return; }
    router.replace('/app'); router.refresh();
  }
  return (
    <>
      <h1 className="text-4xl font-normal tracking-tight">Choose a new password</h1>
      <p className="mb-8 mt-2 text-body">Use at least 8 characters.</p>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" /></div>
        <div><label className="label" htmlFor="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field" /></div>
        <Err m={err} />
        <button disabled={busy} className="btn btn-brand btn-lg w-full disabled:opacity-60">{busy ? 'Saving…' : 'Update password'}</button>
      </form>
    </>
  );
}
