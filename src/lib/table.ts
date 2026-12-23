import type { Order, Status } from './types';
import { orderValue } from './analytics';

export type SortKey = 'date' | 'value' | 'customer';
export interface TableQuery {
  search: string;
  status: Status | 'All';
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

/** Filter, sort and paginate orders for the table. Pure, so it is unit tested. */
export function queryOrders(orders: Order[], q: TableQuery) {
  const text = q.search.trim().toLowerCase();
  const filtered = orders.filter(
    (o) =>
      (q.status === 'All' || o.status === q.status) &&
      (!text || [o.id, o.customer, o.city, o.category].some((f) => f.toLowerCase().includes(text))),
  );

  const dir = q.sortDir === 'asc' ? 1 : -1;
  const compare: Record<SortKey, (a: Order, b: Order) => number> = {
    date: (a, b) => a.date.localeCompare(b.date),
    value: (a, b) => orderValue(a) - orderValue(b),
    customer: (a, b) => a.customer.localeCompare(b.customer),
  };
  const sorted = [...filtered].sort((a, b) => compare[q.sortKey](a, b) * dir);

  const totalPages = Math.max(1, Math.ceil(sorted.length / q.pageSize));
  const page = Math.min(Math.max(1, q.page), totalPages);
  return {
    rows: sorted.slice((page - 1) * q.pageSize, page * q.pageSize),
    total: sorted.length,
    page,
    totalPages,
  };
}
