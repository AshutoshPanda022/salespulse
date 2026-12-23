const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

export const formatINR = (n: number) => inr.format(n);
/** ₹12.3L style short numbers for chart axes */
export const formatCompactINR = (n: number) => '₹' + compact.format(n);
export const formatMonth = (ym: string) =>
  new Date(ym + '-01T00:00:00Z').toLocaleDateString('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' });
