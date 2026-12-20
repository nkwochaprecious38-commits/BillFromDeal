'use client';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { monthLabel } from '@/lib/finance';

const BLUE = '#2563eb'; const AMBER = '#f59e0b'; const GRID = '#e6e8eb';
const fmt = (v: number) => (Math.abs(v) >= 1000 ? `$${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : `$${v}`);
const tip = { contentStyle: { borderRadius: 8, border: '1px solid #e6e8eb', fontSize: 12 }, formatter: (v: unknown) => `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 })}` };

export function BilledCollected({ data }: { data: { month: string; billed: number; collected: number }[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Billed versus collected by month">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={2}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} fontSize={11} />
          <YAxis tickFormatter={fmt} tickLine={false} axisLine={false} fontSize={11} width={52} />
          <Tooltip {...tip} labelFormatter={(l) => monthLabel(String(l))} cursor={{ fill: '#f7f8fa' }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="billed" name="Billed" fill={BLUE} radius={[3, 3, 0, 0]} maxBarSize={22} />
          <Bar dataKey="collected" name="Collected" fill={AMBER} radius={[3, 3, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RecognizedChart({ data }: { data: { month: string; recognized: number }[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Recognized revenue by month">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <defs><linearGradient id="rg" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={BLUE} stopOpacity={0.25} /><stop offset="100%" stopColor={BLUE} stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} fontSize={11} minTickGap={24} />
          <YAxis tickFormatter={fmt} tickLine={false} axisLine={false} fontSize={11} width={52} />
          <Tooltip {...tip} labelFormatter={(l) => monthLabel(String(l))} />
          <Area type="monotone" dataKey="recognized" name="Recognized" stroke={BLUE} strokeWidth={2} fill="url(#rg)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AgingChart({ data }: { data: { bucket: string; amount: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Overdue balance by aging bucket">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="bucket" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickFormatter={fmt} tickLine={false} axisLine={false} fontSize={11} width={52} />
          <Tooltip {...tip} cursor={{ fill: '#f7f8fa' }} />
          <Bar dataKey="amount" name="Overdue" fill={AMBER} radius={[4, 4, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
