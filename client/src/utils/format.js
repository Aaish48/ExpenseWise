const currency = import.meta.env.VITE_CURRENCY || 'INR';

export const formatCurrency = (n = 0) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(n);

export const formatCompact = (n = 0) =>
  new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n);

// Dates are stored as UTC midnight, so we always display them in UTC (no off-by-one day).
export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

// Value for <input type="date"> from a stored date.
export const toInputDate = (d) => new Date(d).toISOString().slice(0, 10);

// Today's date in the user's local timezone, formatted for <input type="date">.
export const todayInput = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const monthLabel = (month, year) =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });

export const currentMonth = () => {
  const n = new Date();
  return { month: n.getMonth() + 1, year: n.getFullYear() };
};
