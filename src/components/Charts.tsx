'use client';

import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { formatCompactINR, formatINR, formatMonth } from '@/lib/format';

const tooltipFormatter = (v: unknown) => formatINR(Number(v));

export function RevenueTrendChart({ data }: { data: { month: string; revenue: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
        <XAxis dataKey="month" tickFormatter={formatMonth} fontSize={12} />
        <YAxis tickFormatter={formatCompactINR} fontSize={12} width={64} />
        <Tooltip formatter={tooltipFormatter} labelFormatter={(m) => formatMonth(String(m))} />
        <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#0ea5e9" strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function CategoryChart({ data }: { data: { category: string; revenue: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" horizontal={false} />
        <XAxis type="number" tickFormatter={formatCompactINR} fontSize={12} />
        <YAxis type="category" dataKey="category" width={90} fontSize={12} />
        <Tooltip formatter={tooltipFormatter} />
        <Bar dataKey="revenue" name="Revenue" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
