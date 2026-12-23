'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { orderSchema, type OrderFormInput, type OrderFormValues } from '@/lib/schema';
import { CATEGORIES, CHANNELS, CITIES, STATUSES, type Order } from '@/lib/types';

interface Props {
  initial?: Order;
  onSave: (values: OrderFormValues) => void;
  onCancel: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * React Hook Form keeps the inputs uncontrolled (fast, few re-renders) and the
 * Zod schema decides what is valid. Errors appear under each field.
 */
export default function OrderForm({ initial, onSave, onCancel }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormInput, unknown, OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: initial ?? {
      date: today(), customer: '', city: 'Bengaluru', category: 'Electronics',
      channel: 'Website', quantity: 1, unitPrice: undefined, status: 'Delivered',
    },
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const field = 'flex flex-col gap-1 text-sm font-medium';
  const err = (msg?: string) => msg && <span className="text-xs font-normal text-red-600">{msg}</span>;

  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/50 p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" aria-labelledby="order-form-title" className="card w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <h2 id="order-form-title" className="mb-4 text-lg font-semibold">{initial ? `Edit ${initial.id}` : 'New order'}</h2>
        <form onSubmit={handleSubmit(onSave)} noValidate className="grid grid-cols-2 gap-3">
          <label className={`${field} col-span-2`}>
            Customer
            <input className="input" {...register('customer')} aria-invalid={!!errors.customer} autoFocus />
            {err(errors.customer?.message)}
          </label>
          <label className={field}>
            Date
            <input type="date" className="input" {...register('date')} aria-invalid={!!errors.date} />
            {err(errors.date?.message)}
          </label>
          <label className={field}>
            City
            <select className="input" {...register('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className={field}>
            Category
            <select className="input" {...register('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className={field}>
            Channel
            <select className="input" {...register('channel')}>{CHANNELS.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className={field}>
            Quantity
            <input type="number" className="input" {...register('quantity')} aria-invalid={!!errors.quantity} />
            {err(errors.quantity?.message)}
          </label>
          <label className={field}>
            Unit price (₹)
            <input type="number" step="1" className="input" {...register('unitPrice')} aria-invalid={!!errors.unitPrice} />
            {err(errors.unitPrice?.message)}
          </label>
          <label className={`${field} col-span-2`}>
            Status
            <select className="input" {...register('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <div className="col-span-2 mt-2 flex justify-end gap-2">
            <button type="button" className="btn" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>Save order</button>
          </div>
        </form>
      </div>
    </div>
  );
}
