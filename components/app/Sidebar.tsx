'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LayoutDashboard, Handshake, Receipt, Users, BadgeDollarSign, LineChart, BarChart3, Bell, Settings, CreditCard, LogOut, Menu, X } from 'lucide-react';
import { Logo } from '@/components/site/Logo';

const LINKS = [
  { href: '/app', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/app/deals', label: 'Deals', icon: Handshake },
  { href: '/app/invoices', label: 'Invoices', icon: Receipt },
  { href: '/app/customers', label: 'Customers', icon: Users },
  { href: '/app/collections', label: 'Collections', icon: BadgeDollarSign },
  { href: '/app/revenue', label: 'Revenue', icon: LineChart },
  { href: '/app/reports', label: 'Reports', icon: BarChart3 },
];
const LINKS2 = [
  { href: '/app/notifications', label: 'Notifications', icon: Bell },
  { href: '/app/settings', label: 'Settings', icon: Settings },
  { href: '/app/billing', label: 'Billing', icon: CreditCard },
];

export function Sidebar({ email, name, planName, unread, deals, dealLimit, ai, aiLimit }: { email: string; name: string; planName: string; unread: number; deals: number; dealLimit: number | null; ai: number; aiLimit: number | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const item = (l: (typeof LINKS)[number], badge?: number) => {
    const on = l.exact ? path === l.href : path.startsWith(l.href);
    return (
      <Link key={l.href} href={l.href} aria-current={on ? 'page' : undefined} className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition ${on ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white'}`}>
        <l.icon size={17} strokeWidth={1.7} />{l.label}
        {!!badge && <span className="ml-auto rounded-full bg-brand px-1.5 text-[11px] text-white">{badge}</span>}
      </Link>
    );
  };
  const meter = (label: string, v: number, max: number | null) => (
    <div>
      <div className="mb-1 flex justify-between text-[11px] text-white/60"><span>{label}</span><span>{v}{max ? ` / ${max}` : ''}</span></div>
      <div className="h-1 rounded-full bg-white/10"><div className={`h-1 rounded-full ${max && v >= max ? 'bg-amber' : 'bg-brand'}`} style={{ width: `${max ? Math.min(100, (v / max) * 100) : 8}%` }} /></div>
    </div>
  );
  const content = (
    <div className="flex h-full flex-col bg-night text-white">
      <div className="px-5 py-5"><Logo dark size={30} /></div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="App">
        {LINKS.map((l) => item(l))}
        <p className="px-3 pb-1 pt-5 text-[11px] uppercase tracking-wider text-white/35">Account</p>
        {LINKS2.map((l) => item(l, l.label === 'Notifications' ? unread : undefined))}
      </nav>
      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="rounded-lg bg-white/5 p-3">
          <p className="mb-3 text-xs font-medium">{planName}</p>
          <div className="space-y-2.5">{meter('Active deals', deals, dealLimit)}{meter('AI this month', ai, aiLimit)}</div>
          <Link href="/app/billing" className="mt-3 block text-xs text-brand-50 underline underline-offset-2 hover:text-white">Manage plan</Link>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-medium">{(name || email)[0]?.toUpperCase()}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-[13px]">{name || 'Account'}</p><p className="truncate text-[11px] text-white/50">{email}</p></div>
          <form action="/auth/signout" method="post"><button className="rounded-md p-2 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out"><LogOut size={16} /></button></form>
        </div>
      </div>
    </div>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{content}</aside>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Logo size={26} />
        <button className="icon-btn" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      </div>
      {open && <div className="fixed inset-x-0 bottom-0 top-14 z-40 lg:hidden">{content}</div>}
    </>
  );
}
