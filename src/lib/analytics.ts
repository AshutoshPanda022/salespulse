import type { Category, Order } from './types';

/** Only delivered orders count as revenue. */
export const isRevenue = (o: Order) => o.status === 'Delivered';
export const orderValue = (o: Order) => o.quantity * o.unitPrice;

export interface Kpis {
  revenue: number;
  orders: number;
  averageOrderValue: number;
  /** cancelled + returned, as a percentage of all orders */
  lossRate: number;
}

export function computeKpis(orders: Order[]): Kpis {
  const delivered = orders.filter(isRevenue);
  const revenue = delivered.reduce((sum, o) => sum + orderValue(o), 0);
  const lost = orders.filter((o) => o.status === 'Cancelled' || o.status === 'Returned').length;
  return {
    revenue,
    orders: orders.length,
    averageOrderValue: delivered.length ? Math.round(revenue / delivered.length) : 0,
    lossRate: orders.length ? Math.round((lost / orders.length) * 1000) / 10 : 0,
  };
}

/** Revenue per month, oldest first: [{ month: '2026-01', revenue }] */
export function monthlyRevenue(orders: Order[]) {
  const totals = new Map<string, number>();
  for (const o of orders.filter(isRevenue)) {
    const month = o.date.slice(0, 7);
    totals.set(month, (totals.get(month) ?? 0) + orderValue(o));
  }
  return [...totals.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, revenue]) => ({ month, revenue }));
}

/** Revenue per category, biggest first. */
export function revenueByCategory(orders: Order[]) {
  const totals = new Map<Category, number>();
  for (const o of orders.filter(isRevenue)) totals.set(o.category, (totals.get(o.category) ?? 0) + orderValue(o));
  return [...totals.entries()].map(([category, revenue]) => ({ category, revenue })).sort((a, b) => b.revenue - a.revenue);
}

/** The `limit` cities with the most revenue. */
export function topCities(orders: Order[], limit = 5) {
  const totals = new Map<string, number>();
  for (const o of orders.filter(isRevenue)) totals.set(o.city, (totals.get(o.city) ?? 0) + orderValue(o));
  return [...totals.entries()]
    .map(([city, revenue]) => ({ city, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

/** Orders on or after the first day of the month `months` months before `today`. */
export function lastMonths(orders: Order[], months: number, today: string) {
  if (months <= 0) return orders;
  const d = new Date(today + 'T00:00:00Z');
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - (months - 1));
  const from = d.toISOString().slice(0, 10);
  return orders.filter((o) => o.date >= from);
}
