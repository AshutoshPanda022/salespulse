import { z } from 'zod';
import { CATEGORIES, CHANNELS, CITIES, STATUSES } from './types';

/**
 * One schema describes a valid order. React Hook Form uses it (through
 * zodResolver) to validate the form and to turn the inputs into numbers.
 */
export const orderSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date'),
  customer: z.string().trim().min(2, 'Enter the customer name').max(60),
  city: z.enum(CITIES),
  category: z.enum(CATEGORIES),
  channel: z.enum(CHANNELS),
  quantity: z.coerce.number().int('Whole numbers only').min(1, 'At least 1').max(100, 'At most 100'),
  unitPrice: z.coerce.number().positive('Price must be more than 0').max(1_000_000),
  status: z.enum(STATUSES),
});

export type OrderFormInput = z.input<typeof orderSchema>;
export type OrderFormValues = z.output<typeof orderSchema>;
