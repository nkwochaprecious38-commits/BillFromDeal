import Link from 'next/link';
import { Logo } from './Logo';
import { FOOTER } from '@/lib/nav';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-night text-white">
      <div className="relative border-t border-white/10">
        <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo dark />
            <p className="mt-6 max-w-xs text-[22px] leading-snug tracking-tight">Every deal, billed, collected and recognized.</p>
            <Link href="/signup" className="btn btn-brand mt-8">Get started</Link>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {Object.entries(FOOTER).map(([h, links]) => (
              <div key={h}>
                <p className="mb-6 text-sm text-white/50">{h}</p>
                <ul className="space-y-3.5">
                  {links.map((l) => (
                    <li key={l.href}><Link href={l.href} className="text-[15px] text-white/90 transition hover:text-white hover:underline underline-offset-4">{l.name}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-start justify-between gap-4 py-6 text-[13px] text-white/60 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} BillFromDeal.</p>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          </div>
          <Link href="/security" className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-1.5 text-white hover:border-white/40">
            <ShieldCheck size={14} /> Row-level security on every table
          </Link>
        </div>
      </div>
    </footer>
  );
}
