'use client';

import { createContext, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import type { Order } from './types';
import type { OrderFormValues } from './schema';
import { generateOrders } from './data';

type Action =
  | { type: 'add'; order: Order }
  | { type: 'update'; id: string; values: OrderFormValues }
  | { type: 'delete'; id: string }
  | { type: 'replaceAll'; orders: Order[] };

export function ordersReducer(state: Order[], action: Action): Order[] {
  switch (action.type) {
    case 'add':
      return [action.order, ...state];
    case 'update':
      return state.map((o) => (o.id === action.id ? { ...o, ...action.values } : o));
    case 'delete':
      return state.filter((o) => o.id !== action.id);
    case 'replaceAll':
      return action.orders;
  }
}

/** Next id = highest existing number + 1, so ids never repeat. */
export function nextOrderId(orders: Order[]) {
  const max = orders.reduce((m, o) => Math.max(m, Number(o.id.replace(/\D/g, '')) || 0), 10000);
  return `ORD-${max + 1}`;
}

const STORAGE_KEY = 'salespulse:orders';

interface OrdersContextValue {
  orders: Order[];
  addOrder: (values: OrderFormValues) => void;
  updateOrder: (id: string, values: OrderFormValues) => void;
  deleteOrder: (id: string) => void;
  resetData: () => void;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children, initialOrders }: { children: ReactNode; initialOrders?: Order[] }) {
  const seed = useMemo(() => initialOrders ?? generateOrders(), [initialOrders]);
  const [orders, dispatch] = useReducer(ordersReducer, seed);
  const loaded = useRef(false);

  // The page is pre-rendered as static HTML with the demo data. localStorage only
  // exists in the browser, so saved changes are loaded after the first render.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) dispatch({ type: 'replaceAll', orders: JSON.parse(saved) as Order[] });
    } catch {
      /* ignore broken storage */
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (loaded.current) localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  const value = useMemo<OrdersContextValue>(
    () => ({
      orders,
      addOrder: (values) => dispatch({ type: 'add', order: { ...values, id: nextOrderId(orders) } }),
      updateOrder: (id, values) => dispatch({ type: 'update', id, values }),
      deleteOrder: (id) => dispatch({ type: 'delete', id }),
      resetData: () => {
        localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: 'replaceAll', orders: seed });
      },
    }),
    [orders, seed],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used inside <OrdersProvider>');
  return ctx;
}
