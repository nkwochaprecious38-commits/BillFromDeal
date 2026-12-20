'use client';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface Slide { title: string; tag: string; sub: string; icon: React.ReactNode }

export function Carousel({ slides }: { slides: Slide[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const go = (dir: 1 | -1) => {
    const el = ref.current; if (!el) return;
    const card = el.children[0] as HTMLElement;
    el.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: 'smooth' });
  };
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    const card = el.children[0] as HTMLElement;
    setIdx(Math.round(el.scrollLeft / (card.offsetWidth + 24)));
  };
  return (
    <div>
      <div className="mb-8 flex items-end justify-between">
        <h2 className="h-section max-w-[16ch]">Why teams choose BillFromDeal</h2>
        <div className="flex gap-1.5">
          <button className="icon-btn disabled:opacity-40" onClick={() => go(-1)} aria-label="Previous" disabled={idx === 0}><ArrowLeft size={16} /></button>
          <button className="icon-btn" onClick={() => go(1)} aria-label="Next"><ArrowRight size={16} /></button>
        </div>
      </div>
      <div ref={ref} onScroll={onScroll} className="-mx-6 flex scroll-pl-6 snap-x snap-mandatory gap-6 md:scroll-pl-16 overflow-x-auto px-6 pb-2 md:-mx-16 md:px-16 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slides.map((s, n) => (
          <article key={s.title} className="relative flex h-[480px] w-[86%] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-b from-[#eef0f3] via-[#9aa0a8] to-night p-6 text-white sm:w-[420px] md:h-[570px]">
            <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'radial-gradient(#ffffff55 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-lg">{s.icon}</div>
            <div className="relative">
              <p className="text-[24px] font-normal leading-snug tracking-tight">{s.title}</p>
              <div className="mt-6 flex items-end justify-between">
                <div className="text-sm"><p className="font-medium">{s.tag}</p><p className="text-white/70">{s.sub}</p></div>
                <span className="font-mono text-xs text-white/60">0{n + 1}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-8 flex items-center gap-3 font-mono text-[10px] text-muted" aria-hidden>
        <span>01</span>
        <span className="flex items-center gap-1">[
          {slides.map((_, n) => <i key={n} className={`block h-1 rounded-full transition-all ${n === idx ? 'w-7 bg-brand' : 'w-1.5 bg-line'}`} />)}
        ]</span>
        <span>0{slides.length}</span>
      </div>
    </div>
  );
}
