import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Terms of Service' };
const S = [
  ['1. Agreement', 'By creating an account or using BillFromDeal you agree to these terms. If you use the service for an organization, you confirm you may bind it.'],
  ['2. The service', 'BillFromDeal provides tools to record deals, generate invoice and revenue schedules, track collections and produce reports. It is a software tool and does not provide accounting, tax or legal advice. You are responsible for verifying outputs and for confirming accounting treatment with a qualified professional.'],
  ['3. Accounts', 'You are responsible for your credentials and for activity under your account. Provide accurate information and keep it up to date.'],
  ['4. Plans and payment', 'Paid plans are billed monthly via Stripe. Plans are activated after payment is confirmed. You can stop your subscription at any time; access to paid limits ends with the paid period.'],
  ['5. Your data', 'You own the data you put into BillFromDeal. You grant us the limited right to process it to provide the service, including sending contract content you choose to extract to our AI provider.'],
  ['6. Acceptable use', 'Do not misuse the service, attempt to access other accounts, or use it to process unlawful content.'],
  ['7. Disclaimer and liability', 'The service is provided “as is”. To the extent permitted by law, we are not liable for indirect or consequential losses arising from your use of the service.'],
  ['8. Changes', 'We may update these terms. Continued use after an update means you accept the new terms.'],
];
export default function Terms() {
  return (<section className="container-x max-w-3xl py-16 md:py-24"><h1 className="h-hero !text-5xl">Terms of Service</h1><p className="mt-4 text-sm text-muted">Last updated December 2026. This is a general template — have it reviewed by counsel before relying on it.</p><div className="mt-12 space-y-8">{S.map(([h, p]) => <div key={h}><h2 className="text-xl tracking-tight">{h}</h2><p className="mt-2 leading-relaxed text-body">{p}</p></div>)}</div></section>);
}
