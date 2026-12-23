'use client';

import { useMemo, useState } from 'react';
import { useOrders } from '@/lib/ordersStore';
import { queryOrders, type SortKey, type TableQuery } from '@/lib/table';
import { orderValue } from '@/lib/analytics';
import { formatINR } from '@/lib/format';
import { STATUSES, type Order, type Status } from '@/lib/types';
import OrderForm from './OrderForm';

const STATUS_STYLE: Record<Status, string> = {
  Delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Shipped: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  Cancelled: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Returned: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
};

type FormState = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; order: Order };

export default function OrdersManager() {
  const { orders, addOrder, updateOrder, deleteOrder, resetData } = useOrders();
  const [query, setQuery] = useState<TableQuery>({
    search: '', status: 'All', sortKey: 'date', sortDir: 'desc', page: 1, pageSize: 10,
  });
  const [form, setForm] = useState<FormState>({ mode: 'closed' });

  const result = useMemo(() => queryOrders(orders, query), [orders, query]);
  // Any filter change goes back to page 1.
  const update = (changes: Partial<TableQuery>) => setQuery((q) => ({ ...q, page: 1, ...changes }));

  function sortBy(key: SortKey) {
    update({ sortKey: key, sortDir: query.sortKey === key && query.sortDir === 'desc' ? 'asc' : 'desc' });
  }
  const arrow = (key: SortKey) => (query.sortKey === key ? (query.sortDir === 'asc' ? ' ▲' : ' ▼') : '');
  const ariaSort = (key: SortKey) => (query.sortKey === key ? (query.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="flex gap-2">
          <button className="btn" onClick={() => window.confirm('Reset all orders to the demo data?') && resetData()}>Reset data</button>
          <button className="btn btn-primary" onClick={() => setForm({ mode: 'new' })}>+ New order</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search" className="input flex-1" placeholder="Search id, customer, city or category"
          aria-label="Search orders" value={query.search} onChange={(e) => update({ search: e.target.value })}
        />
        <select className="input" aria-label="Filter by status" value={query.status} onChange={(e) => update({ status: e.target.value as Status | 'All' })}>
          <option value="All">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3" aria-sort={ariaSort('date')}><button onClick={() => sortBy('date')}>Date{arrow('date')}</button></th>
              <th className="px-4 py-3" aria-sort={ariaSort('customer')}><button onClick={() => sortBy('customer')}>Customer{arrow('customer')}</button></th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right" aria-sort={ariaSort('value')}><button onClick={() => sortBy('value')}>Value{arrow('value')}</button></th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {result.rows.map((o) => (
              <tr key={o.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="px-4 py-2 font-mono text-xs">{o.id}</td>
                <td className="px-4 py-2">{o.date}</td>
                <td className="px-4 py-2">{o.customer}</td>
                <td className="px-4 py-2">{o.city}</td>
                <td className="px-4 py-2">{o.category}</td>
                <td className="px-4 py-2 text-right font-medium">{formatINR(orderValue(o))}</td>
                <td className="px-4 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[o.status]}`}>{o.status}</span></td>
                <td className="whitespace-nowrap px-4 py-2 text-right">
                  <button className="text-brand hover:underline" onClick={() => setForm({ mode: 'edit', order: o })} aria-label={`Edit ${o.id}`}>Edit</button>
                  <button className="ml-3 text-red-600 hover:underline" onClick={() => window.confirm(`Delete ${o.id}?`) && deleteOrder(o.id)} aria-label={`Delete ${o.id}`}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {result.total === 0 && <p className="p-8 text-center text-slate-500">No orders match.</p>}
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-500">{result.total.toLocaleString('en-IN')} orders</span>
        <div className="flex items-center gap-2">
          <button className="btn" disabled={result.page === 1} onClick={() => setQuery((q) => ({ ...q, page: result.page - 1 }))}>Previous</button>
          <span>Page {result.page} of {result.totalPages}</span>
          <button className="btn" disabled={result.page === result.totalPages} onClick={() => setQuery((q) => ({ ...q, page: result.page + 1 }))}>Next</button>
        </div>
      </div>

      {form.mode !== 'closed' && (
        <OrderForm
          initial={form.mode === 'edit' ? form.order : undefined}
          onCancel={() => setForm({ mode: 'closed' })}
          onSave={(values) => {
            if (form.mode === 'edit') updateOrder(form.order.id, values);
            else addOrder(values);
            setForm({ mode: 'closed' });
          }}
        />
      )}
    </div>
  );
}
