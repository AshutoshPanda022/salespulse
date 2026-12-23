import { generateOrders, seededRandom } from './data';
import { computeKpis, lastMonths, monthlyRevenue, revenueByCategory, topCities } from './analytics';
import { queryOrders } from './table';
import { orderSchema } from './schema';
import { nextOrderId, ordersReducer } from './ordersStore';
import type { Order } from './types';

const o = (over: Partial<Order>): Order => ({
  id: 'ORD-1', date: '2026-11-10', customer: 'Asha Das', city: 'Pune', category: 'Books',
  channel: 'App', quantity: 1, unitPrice: 100, status: 'Delivered', ...over,
});

describe('data', () => {
  it('is the same for the same seed', () => {
    expect(generateOrders(50, 7)).toEqual(generateOrders(50, 7));
    expect(seededRandom(1)()).not.toBe(seededRandom(2)());
  });
  it('makes valid orders', () => {
    for (const order of generateOrders(100)) expect(orderSchema.safeParse(order).success).toBe(true);
  });
});

describe('analytics', () => {
  const orders = [
    o({ id: 'a', quantity: 2, unitPrice: 500, category: 'Fashion', city: 'Delhi' }),
    o({ id: 'b', unitPrice: 300, date: '2026-12-01' }),
    o({ id: 'c', unitPrice: 9999, status: 'Cancelled' }),
    o({ id: 'd', unitPrice: 50, status: 'Returned', date: '2025-01-05' }),
  ];

  it('counts only delivered revenue', () => {
    expect(computeKpis(orders)).toEqual({ revenue: 1300, orders: 4, averageOrderValue: 650, lossRate: 50 });
    expect(computeKpis([]).averageOrderValue).toBe(0);
  });
  it('groups by month, category and city', () => {
    expect(monthlyRevenue(orders)).toEqual([{ month: '2026-11', revenue: 1000 }, { month: '2026-12', revenue: 300 }]);
    expect(revenueByCategory(orders)[0]).toEqual({ category: 'Fashion', revenue: 1000 });
    expect(topCities(orders, 1)).toEqual([{ city: 'Delhi', revenue: 1000 }]);
  });
  it('keeps orders from the last N months', () => {
    expect(lastMonths(orders, 2, '2026-12-15').map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('queryOrders', () => {
  const orders = generateOrders(35);
  const base = { search: '', status: 'All' as const, sortKey: 'date' as const, sortDir: 'desc' as const, page: 1, pageSize: 10 };

  it('paginates and clamps the page', () => {
    const r = queryOrders(orders, { ...base, page: 99 });
    expect(r.totalPages).toBe(4);
    expect(r.page).toBe(4);
    expect(r.rows).toHaveLength(5);
  });
  it('filters by status and search', () => {
    const r = queryOrders(orders, { ...base, status: 'Delivered', pageSize: 100 });
    expect(r.rows.every((x) => x.status === 'Delivered')).toBe(true);
    expect(queryOrders(orders, { ...base, search: 'ord-10001' }).total).toBe(1);
  });
  it('sorts by value', () => {
    const r = queryOrders(orders, { ...base, sortKey: 'value', sortDir: 'asc', pageSize: 100 });
    const values = r.rows.map((x) => x.quantity * x.unitPrice);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });
});

describe('orderSchema', () => {
  it('turns number strings into numbers and reports bad input', () => {
    const ok = orderSchema.parse({ ...o({}), quantity: '3', unitPrice: '250' });
    expect(ok.quantity).toBe(3);
    const bad = orderSchema.safeParse({ ...o({}), customer: 'A', quantity: 0, unitPrice: -5 });
    expect(bad.success).toBe(false);
    if (!bad.success) expect(bad.error.issues.map((i) => i.path[0]).sort()).toEqual(['customer', 'quantity', 'unitPrice']);
  });
});

describe('ordersReducer', () => {
  it('adds, updates and deletes without mutating', () => {
    const start = [o({ id: 'ORD-10005' })];
    const added = ordersReducer(start, { type: 'add', order: o({ id: nextOrderId(start) }) });
    expect(added.map((x) => x.id)).toEqual(['ORD-10006', 'ORD-10005']);
    expect(start).toHaveLength(1);
    const { id: _id, ...values } = o({ customer: 'Ravi Nair' });
    expect(ordersReducer(added, { type: 'update', id: 'ORD-10005', values })[1].customer).toBe('Ravi Nair');
    expect(ordersReducer(added, { type: 'delete', id: 'ORD-10006' })).toHaveLength(1);
  });
});
