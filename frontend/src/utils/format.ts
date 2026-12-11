const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const longDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

const shortDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
});

const monthFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
});

const dayFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
});

export const formatPrice = (value: number): string =>
  currencyFormatter.format(value);

export const formatDate = (value: string | Date): string =>
  dateFormatter.format(new Date(value));

export const formatLongDate = (value: string | Date): string =>
  longDateFormatter.format(new Date(value));

export const formatTime = (value: string | Date): string =>
  timeFormatter.format(new Date(value));

export const formatShortDate = (value: string | Date): string =>
  shortDateFormatter.format(new Date(value));

export const formatMonth = (value: string | Date): string =>
  monthFormatter.format(new Date(value)).toUpperCase();

export const formatDay = (value: string | Date): string =>
  dayFormatter.format(new Date(value));

export const formatDateTime = (value: string | Date): string =>
  `${formatDate(value)} · ${formatTime(value)}`;

export const toDateTimeLocal = (value: string | Date): string => {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
};

export const toIsoDate = (value: string): string =>
  value ? new Date(`${value}T00:00:00`).toISOString() : '';

export const initials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

export const isPast = (value: string | Date): boolean =>
  new Date(value).getTime() <= Date.now();

export const daysUntil = (value: string | Date): number => {
  const diff = new Date(value).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
};

export const seatsLabel = (available: number): string => {
  if (available === 0) return 'Sold out';
  if (available <= 10) return `Only ${available} left`;
  return `${available} seats available`;
};
