import { CATEGORIES, CHANNELS, CITIES, type Category, type Order, type Status } from './types';

/**
 * Small seeded random number generator (mulberry32). The same seed always gives
 * the same numbers, so the demo data is identical on every visit and in tests.
 */
export function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRICE_RANGE: Record<Category, [number, number]> = {
  Electronics: [1500, 60000],
  Fashion: [400, 4000],
  Home: [300, 12000],
  Beauty: [150, 2500],
  Books: [150, 1200],
  Grocery: [80, 1500],
};

const FIRST = ['Aarav', 'Diya', 'Rohan', 'Ananya', 'Kabir', 'Isha', 'Arjun', 'Meera', 'Vivaan', 'Sara', 'Aditya', 'Priya'];
const LAST = ['Sharma', 'Patel', 'Das', 'Reddy', 'Iyer', 'Mishra', 'Nair', 'Singh', 'Mohanty', 'Gupta'];

function pick<T>(rand: () => number, list: readonly T[]): T {
  return list[Math.floor(rand() * list.length)];
}

/** Builds `count` demo orders spread over the 12 months before `endDate`. */
export function generateOrders(count = 600, seed = 42, endDate = '2026-12-15'): Order[] {
  const rand = seededRandom(seed);
  const end = new Date(endDate + 'T00:00:00Z').getTime();
  const yearMs = 365 * 24 * 60 * 60 * 1000;
  const orders: Order[] = [];

  for (let i = 0; i < count; i++) {
    const time = end - rand() * yearMs;
    const date = new Date(time);
    // Festive season (Oct to Dec) gets more Electronics and Fashion orders.
    const festive = date.getUTCMonth() >= 9;
    const category = festive && rand() < 0.35 ? pick(rand, ['Electronics', 'Fashion'] as const) : pick(rand, CATEGORIES);
    const [min, max] = PRICE_RANGE[category];
    const r = rand();
    const status: Status = r < 0.78 ? 'Delivered' : r < 0.88 ? 'Shipped' : r < 0.95 ? 'Cancelled' : 'Returned';

    orders.push({
      id: `ORD-${String(10001 + i)}`,
      date: date.toISOString().slice(0, 10),
      customer: `${pick(rand, FIRST)} ${pick(rand, LAST)}`,
      city: pick(rand, CITIES),
      category,
      channel: pick(rand, CHANNELS),
      quantity: 1 + Math.floor(rand() * 4),
      unitPrice: Math.round(min + rand() * (max - min)),
      status,
    });
  }
  return orders.sort((a, b) => b.date.localeCompare(a.date));
}
