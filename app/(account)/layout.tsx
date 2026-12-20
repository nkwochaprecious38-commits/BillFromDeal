import Link from 'next/link';
import { Logo } from '@/components/site/Logo';
import { Receipt, Wallet, LineChart, FileSignature } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col px-6 py-8 md:px-16">
        <div className="flex items-center justify-between"><Logo /><Link href="/" className="text-sm text-muted hover:text-ink">← Back to site</Link></div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">{children}</div>
        <p className="text-xs text-muted">© {new Date().getFullYear()} BillFromDeal</p>
      </div>
      <div className="relative hidden overflow-hidden bg-night text-white lg:block">
        <div className="dotfield absolute inset-0 opacity-60" aria-hidden />
        <div className="relative flex h-full flex-col justify-center gap-10 p-16">
          <h2 className="h-section max-w-[14ch] text-white">Every deal, billed, collected and recognized.</h2>
          <ul className="space-y-5">
            {[[FileSignature, 'Enter a deal once'], [Receipt, 'Invoices are scheduled for you'], [Wallet, 'Track collections and aging'], [LineChart, 'See revenue recognized']].map(([I, t]) => { const Ic = I as typeof Receipt; return <li key={t as string} className="flex items-center gap-4 text-lg"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand"><Ic size={20} strokeWidth={1.6} /></span>{t as string}</li>; })}
          </ul>
        </div>
      </div>
    </div>
  );
}
