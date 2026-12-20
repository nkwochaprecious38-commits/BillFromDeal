import Link from 'next/link';

export function Logo({ dark = false, size = 36 }: { dark?: boolean; size?: number }) {
  return (
    <Link href="/" aria-label="BillFromDeal home" className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className={dark ? 'rounded-md bg-white p-1' : ''}>
        <img src="/mark.png" alt="" width={Math.round(size * 1.31)} height={size} style={{ height: size, width: 'auto' }} />
      </span>
      <span className={`text-[22px] font-semibold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>
        BillFrom<span className="text-brand">Deal</span>
      </span>
    </Link>
  );
}
