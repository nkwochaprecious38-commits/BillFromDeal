import type { Metadata } from 'next';
import { Lock, Database, KeyRound, FileLock2, ShieldCheck, Bot } from 'lucide-react';
import { FinalCta, PageHero } from '@/components/site/ui';
export const metadata: Metadata = { title: 'Security', description: 'How BillFromDeal protects your data.' };
const ITEMS = [
  [Database, 'Row-level security', 'Every table enforces row-level security so each account can only read and change its own records.'],
  [FileLock2, 'Private contract storage', 'Uploaded contracts live in a private bucket scoped to your user folder. There are no public links.'],
  [KeyRound, 'Managed authentication', 'Sign-in, sessions and password recovery are handled by Supabase Auth. Routes inside the app require a valid session.'],
  [Lock, 'Encrypted in transit', 'Traffic between your browser, our app and the database uses TLS.'],
  [ShieldCheck, 'Verified payments only', 'Plans activate only after Stripe confirms payment to our webhook, whose signature we verify. A redirect alone never unlocks a plan.'],
  [Bot, 'Careful AI use', 'AI calls run on the server with limits per plan. Keys are never exposed to the browser, and AI never calculates money.'],
] as const;
export default function Security() {
  return (
    <>
      <PageHero eyebrow="Security" title="Security you can inspect." sub="Plain-language detail on how your data is protected. We do not claim certifications we do not hold." cta={false} />
      <section className="container-x pb-24"><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{ITEMS.map(([I, t, d]) => <div key={t} className="rounded-xl bg-mist p-7"><I size={24} strokeWidth={1.5} className="text-brand" /><h2 className="mt-10 text-xl tracking-tight">{t}</h2><p className="mt-3 text-[15px] leading-relaxed text-body">{d}</p></div>)}</div></section>
      <FinalCta />
    </>
  );
}
