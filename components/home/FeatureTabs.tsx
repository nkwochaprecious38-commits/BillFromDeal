'use client';
import { useEffect, useState } from 'react';
import { CalendarClock, Layers, Repeat, Receipt, FileText, Gauge, Coins, Workflow } from 'lucide-react';
import { Art } from '@/components/site/ui';

const ITEMS = [
  { t: 'Adapt pricing as you go', d: 'Monthly, quarterly, annual, one-time or milestone — change a deal’s terms and the schedule follows, without rebuilding anything.', icons: [Repeat, CalendarClock, Layers, Coins, Receipt] },
  { t: 'Capture every term', d: 'Enter a deal by hand or let AI read the contract. Value, dates, cadence and payment terms land in one structured record.', icons: [FileText, Workflow, Gauge, Layers, Coins] },
  { t: 'Bill and recognize, automatically', d: 'Invoices and a ratable revenue schedule are generated from the same deal, so billing and revenue always agree.', icons: [Receipt, CalendarClock, Coins, Repeat, Gauge] },
];

export function FeatureTabs() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((v) => (v + 1) % ITEMS.length), 6000);
    return () => clearInterval(id);
  }, [paused]);
  return (
    <div className="grid gap-10 lg:grid-cols-[400px_1fr]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div role="tablist" aria-label="Pricing capabilities">
        {ITEMS.map((it, n) => (
          <div key={it.t} className={`border-t ${n === i ? 'relative border-line' : 'border-line'}`}>
            {n === i && <span className="absolute -top-px left-0 h-px w-12 bg-brand" />}
            <button role="tab" aria-selected={n === i} onClick={() => setI(n)} className={`w-full py-5 text-left text-[17px] transition-colors ${n === i ? 'text-ink' : 'text-muted hover:text-ink'}`}>
              <span className="font-medium">{it.t}</span>
              <span className={`grid transition-all duration-300 ${n === i ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <span className="overflow-hidden text-[15px] leading-relaxed text-body">{it.d}</span>
              </span>
            </button>
          </div>
        ))}
        <div className="border-t border-line" />
      </div>
      <div role="tabpanel"><Art key={i} icons={ITEMS[i].icons} height="h-[320px] md:h-[440px]" /></div>
    </div>
  );
}
