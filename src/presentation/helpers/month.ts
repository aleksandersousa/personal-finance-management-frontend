const MONTH_REGEX = /^(\d{4})-(\d{2})$/;

const pad = (value: number) => String(value).padStart(2, '0');

export const toMonthKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

export const getCurrentMonth = () => toMonthKey(new Date());

export const isValidMonth = (value?: string | null): value is string =>
  Boolean(value && MONTH_REGEX.test(value));

export const shiftMonth = (month: string, delta: number) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return toMonthKey(new Date(year, monthNumber - 1 + delta, 1));
};

export const formatMonthLabel = (
  month: string,
  options: { withYear?: boolean } = {}
) => {
  const [year, monthNumber] = month.split('-').map(Number);
  const date = new Date(year, monthNumber - 1, 1);
  const label = date.toLocaleDateString('pt-BR', {
    month: 'long',
    ...(options.withYear !== false && { year: 'numeric' }),
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export const toCalendarDate = (value: Date | string) => {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};

export const daysFromToday = (value: Date | string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = toCalendarDate(value);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
};

export const formatShortDate = (value: Date | string) =>
  toCalendarDate(value)
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    .replace('.', '');

export const atLocalNoon = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);

export const isPendingRecurringIncome = (entry: {
  entryType?: string;
  recurrenceId?: string | null;
  dueDate: Date | string;
}) =>
  entry.entryType === 'INCOME' &&
  Boolean(entry.recurrenceId) &&
  daysFromToday(entry.dueDate) > 0;
