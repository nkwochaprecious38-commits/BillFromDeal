'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { Logo } from './Logo';
import { NAV } from '@/lib/nav';

type Item = { name: string; desc: string; href: string };

function Col({ title, items }: { title?: string; items: Item[] }) {
  return (
    <div>
      {title && <p className="mb-3 text-[13px] text-muted">{title}</p>}
      <ul className="space-y-1">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="group/i block rounded-md px-3 py-2.5 -mx-3 hover:bg-mist">
              <span className="flex items-center gap-1 text-[15px] font-medium">{i.name}<ArrowUpRight size={13} className="opacity-0 transition group-hover/i:opacity-60" /></span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted">{i.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Panel({ children, w }: { children: React.ReactNode; w: string }) {
  return (
    <div className="invisible absolute left-0 top-full z-50 pt-3 opacity-0 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
      <div className={`rounded-xl border border-line bg-white p-6 shadow-[0_20px_50px_-20px_rgba(0,0,0,.25)] ${w}`}>{children}</div>
    </div>
  );
}

export function Header({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  const trigger = 'flex h-[74px] items-center gap-1 px-3.5 text-[15px] font-medium text-ink/90 hover:text-ink';
  return (
    <>
      <div className="bg-brand text-white">
        <Link href="/signup" className="flex h-10 items-center justify-center gap-2 px-4 text-center text-[13px] font-medium sm:text-sm">
          Start free — your first 3 deals are on us. No card required.
          <ArrowUpRight size={14} />
        </Link>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-[74px] items-center justify-between">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center lg:flex" aria-label="Main">
              <div className="group relative">
                <button className={trigger} aria-haspopup="true">Products <ChevronDown size={14} className="opacity-60" /></button>
                <Panel w="w-[680px]">
                  <div className="grid grid-cols-2 gap-x-8">
                    <Col items={NAV.products.slice(0, 3)} />
                    <Col items={NAV.products.slice(3)} />
                  </div>
                </Panel>
              </div>
              <div className="group relative">
                <button className={trigger} aria-haspopup="true">Solutions <ChevronDown size={14} className="opacity-60" /></button>
                <Panel w="w-[720px]">
                  <div className="grid grid-cols-2 gap-x-8">
                    <Col title="By team" items={NAV.teams} />
                    <Col title="By billing model" items={NAV.models} />
                  </div>
                </Panel>
              </div>
              <div className="group relative">
                <button className={trigger} aria-haspopup="true">Resources <ChevronDown size={14} className="opacity-60" /></button>
                <Panel w="w-[380px]"><Col items={NAV.resources} /></Panel>
              </div>
              <Link href="/pricing" className={trigger}>Pricing</Link>
            </nav>
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            {signedIn ? (
              <Link href="/app" className="btn btn-brand">Open dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn text-ink hover:bg-mist">Sign in</Link>
                <Link href="/signup" className="btn btn-brand">Get started</Link>
              </>
            )}
          </div>
          <button className="icon-btn lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[114px] z-30 overflow-y-auto bg-white lg:hidden">
          <div className="container-x py-4">
            {[
              ['Products', NAV.products],
              ['Solutions', [...NAV.teams, ...NAV.models]],
              ['Resources', NAV.resources],
            ].map(([label, items]) => (
              <div key={label as string} className="border-b border-line">
                <button className="flex w-full items-center justify-between py-4 text-left text-lg" onClick={() => setAcc(acc === label ? null : (label as string))} aria-expanded={acc === label}>
                  {label as string}<ChevronDown size={18} className={`transition ${acc === label ? 'rotate-180' : ''}`} />
                </button>
                {acc === label && (
                  <ul className="pb-3">
                    {(items as Item[]).map((i) => (
                      <li key={i.href}><Link href={i.href} className="block py-2.5 text-[15px] text-body">{i.name}</Link></li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <Link href="/pricing" className="block border-b border-line py-4 text-lg">Pricing</Link>
            <div className="mt-6 grid gap-3">
              {signedIn ? (
                <Link href="/app" className="btn btn-brand btn-lg">Open dashboard</Link>
              ) : (
                <>
                  <Link href="/signup" className="btn btn-brand btn-lg">Get started</Link>
                  <Link href="/login" className="btn btn-outline btn-lg">Sign in</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
