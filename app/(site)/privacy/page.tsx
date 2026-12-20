import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Privacy Policy' };
const S = [
  ['What we collect', 'Account details (name, email, company), the customer, deal, invoice and contract data you enter or upload, usage counts such as AI extractions, and basic technical logs.'],
  ['How we use it', 'To operate the service, authenticate you, calculate schedules and reports, enforce plan limits, provide support, and keep the service secure.'],
  ['AI processing', 'When you choose to extract terms from a contract or draft a reminder, the relevant content is sent to Google’s Gemini API to produce the result. It is only sent when you trigger the action.'],
  ['Payments', 'Payments are handled by Stripe. We receive confirmation of the payment and plan, not your card details.'],
  ['Storage and security', 'Data is stored with Supabase, protected by row-level security. Contracts are kept in private storage.'],
  ['Your choices', 'You can export your data to CSV and ask us to delete your account and data by contacting us.'],
  ['Contact', 'Questions about privacy? Use the contact page.'],
];
export default function Privacy() {
  return (<section className="container-x max-w-3xl py-16 md:py-24"><h1 className="h-hero !text-5xl">Privacy Policy</h1><p className="mt-4 text-sm text-muted">Last updated December 2026. This is a general template — have it reviewed by counsel before relying on it.</p><div className="mt-12 space-y-8">{S.map(([h, p]) => <div key={h}><h2 className="text-xl tracking-tight">{h}</h2><p className="mt-2 leading-relaxed text-body">{p}</p></div>)}</div></section>);
}
