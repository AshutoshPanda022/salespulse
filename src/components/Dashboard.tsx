'use client';

import { useMemo, useState } from 'react';
import { useOrders } from '@/lib/ordersStore';
import { computeKpis, lastMonths, monthlyRevenue, revenueByCategory, topCities } from '@/lib/analytics';
import { formatINR } from '@/lib/format';
import KpiCard from './KpiCard';
import { CategoryChart, RevenueTrendChart } from './Charts';

const RANGES = [
  { months: 3, label: 'Last 3 months' },
  { months: 6, label: 'Last 6 months' },
  { months: 12, label: 'Last 12 months' },
];

// The demo data ends on this date, so ranges are counted back from it.
const TODAY = '2026-12-15';

export default function Dashboard() {
  const { orders } = useOrders();
  const [months, setMonths] = useState(12);

  // Every number on the page is derived from the orders list with pure functions.
  const inRange = useMemo(() => lastMonths(orders, months, TODAY), [orders, months]);
  const kpis = useMemo(() => computeKpis(inRange), [inRange]);
  const trend = useMemo(() => monthlyRevenue(inRange), [inRange]);
  const byCategory = useMemo(() => revenueByCategory(inRange), [inRange]);
  const cities = useMemo(() => topCities(inRange), [inRange]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Sales overview</h1>
          <p className="text-sm text-slate-500">Revenue counts delivered orders only.</p>
        </div>
        <select className="input" aria-label="Date range" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
          {RANGES.map((r) => <option key={r.months} value={r.months}>{r.label}</option>)}
        </select>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Key figures">
        <KpiCard label="Revenue" value={formatINR(kpis.revenue)} />
        <KpiCard label="Orders" value={kpis.orders.toLocaleString('en-IN')} />
        <KpiCard label="Average order value" value={formatINR(kpis.averageOrderValue)} />
        <KpiCard label="Cancelled or returned" value={`${kpis.lossRate}%`} hint="Share of all orders" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h2 className="mb-2 font-semibold">Monthly revenue</h2>
          <RevenueTrendChart data={trend} />
        </div>
        <div className="card">
          <h2 className="mb-2 font-semibold">Top cities</h2>
          <ol className="space-y-3">
            {cities.map((c, i) => (
              <li key={c.city} className="flex items-center justify-between text-sm">
                <span><span className="mr-2 text-slate-400">{i + 1}.</span>{c.city}</span>
                <span className="font-semibold">{formatINR(c.revenue)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="card">
        <h2 className="mb-2 font-semibold">Revenue by category</h2>
        <CategoryChart data={byCategory} />
      </section>
    </div>
  );
}
