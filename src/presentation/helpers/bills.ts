import type {
  CategoryBreakdownItemModel,
  EntryModel,
  MonthlySummaryModel,
  OpenExpenseItemModel,
} from '@/domain/models';
import { daysFromToday } from './month';

export type BillStatus =
  | 'overdue'
  | 'due-today'
  | 'due-soon'
  | 'upcoming'
  | 'paid';

export interface Bill {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  categoryName: string | null;
  categoryColor: string | null;
  isRecurring: boolean;
  isPaid: boolean;
  fromPreviousMonth: boolean;
}

export interface AlertGroup {
  count: number;
  amount: number;
  bills: Bill[];
}

export interface BillAlerts {
  overdue: AlertGroup;
  dueToday: AlertGroup;
  dueSoon: AlertGroup;
  upcoming: AlertGroup;
  attentionCount: number;
}

export const DUE_SOON_DAYS = 3;
export const UPCOMING_DAYS = 7;

export type CategoryColorMap = Record<string, string>;

const toDateString = (value: Date | string) =>
  typeof value === 'string' ? value : value.toISOString();

const fromOpenExpense = (
  item: OpenExpenseItemModel,
  fromPreviousMonth: boolean,
  colors: CategoryColorMap
): Bill => ({
  id: item.id,
  description: item.description,
  amount: item.amount,
  dueDate: toDateString(item.dueDate),
  categoryName: item.categoryName,
  categoryColor: item.categoryName ? (colors[item.categoryName] ?? null) : null,
  isRecurring: Boolean(item.recurrenceId),
  isPaid: false,
  fromPreviousMonth,
});

const fromEntry = (entry: EntryModel, colors: CategoryColorMap): Bill => ({
  id: entry.id,
  description: entry.description,
  amount: entry.amount,
  dueDate: toDateString(entry.dueDate),
  categoryName: entry.categoryName ?? null,
  categoryColor: entry.categoryName
    ? (colors[entry.categoryName] ?? null)
    : null,
  isRecurring: Boolean(entry.recurrenceId),
  isPaid: entry.isPaid,
  fromPreviousMonth: false,
});

const byDueDate = (a: Bill, b: Bill) =>
  new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();

export const getBillStatus = (bill: Bill): BillStatus => {
  if (bill.isPaid) return 'paid';
  const days = daysFromToday(bill.dueDate);
  if (days < 0) return 'overdue';
  if (days === 0) return 'due-today';
  if (days <= DUE_SOON_DAYS) return 'due-soon';
  return 'upcoming';
};

export const describeDue = (bill: Bill) => {
  const days = daysFromToday(bill.dueDate);
  if (bill.isPaid) return 'Pago';
  if (days < -1) return `Atrasada há ${Math.abs(days)} dias`;
  if (days === -1) return 'Venceu ontem';
  if (days === 0) return 'Vence hoje';
  if (days === 1) return 'Vence amanhã';
  return `Vence em ${days} dias`;
};

export const buildUnpaidBills = (
  summary: MonthlySummaryModel,
  colors: CategoryColorMap = {}
): Bill[] => {
  const open = summary.openExpenses ?? { currentMonth: [], overdue: [] };
  return [
    ...open.overdue.map(item => fromOpenExpense(item, true, colors)),
    ...open.currentMonth.map(item => fromOpenExpense(item, false, colors)),
  ].sort(byDueDate);
};

export const buildPaidBills = (
  entries: EntryModel[],
  colors: CategoryColorMap = {}
): Bill[] =>
  entries
    .filter(entry => entry.entryType !== 'INCOME' && entry.isPaid)
    .map(entry => fromEntry(entry, colors))
    .sort(byDueDate);

const group = (bills: Bill[]): AlertGroup => ({
  count: bills.length,
  amount: bills.reduce((sum, bill) => sum + bill.amount, 0),
  bills,
});

export const buildAlerts = (unpaid: Bill[]): BillAlerts => {
  const overdue: Bill[] = [];
  const dueToday: Bill[] = [];
  const dueSoon: Bill[] = [];
  const upcoming: Bill[] = [];

  unpaid.forEach(bill => {
    const days = daysFromToday(bill.dueDate);
    if (days < 0) overdue.push(bill);
    else if (days === 0) dueToday.push(bill);
    else if (days <= DUE_SOON_DAYS) dueSoon.push(bill);
    else if (days <= UPCOMING_DAYS) upcoming.push(bill);
  });

  return {
    overdue: group(overdue),
    dueToday: group(dueToday),
    dueSoon: group(dueSoon),
    upcoming: group(upcoming),
    attentionCount: overdue.length + dueToday.length + dueSoon.length,
  };
};

export interface CategorySpending {
  id: string;
  name: string;
  color: string;
  total: number;
  paid: number;
  unpaid: number;
  percentage: number;
}

const FALLBACK_COLORS = [
  'var(--color-category-1)',
  'var(--color-category-2)',
  'var(--color-category-3)',
  'var(--color-category-4)',
  'var(--color-category-5)',
  'var(--color-category-6)',
  'var(--color-category-7)',
  'var(--color-category-8)',
];

export const buildCategorySpending = (
  items: CategoryBreakdownItemModel[],
  colorsById: CategoryColorMap,
  maxItems = 6
): { total: number; categories: CategorySpending[] } => {
  const expenses = items
    .filter(item => item.type === 'EXPENSE')
    .map(item => ({
      item,
      total: item.total + (item.unpaidAmount || 0),
    }))
    .filter(({ total }) => total > 0)
    .sort((a, b) => b.total - a.total);

  const total = expenses.reduce((sum, { total }) => sum + total, 0);
  if (total === 0) return { total: 0, categories: [] };

  const mapped: CategorySpending[] = expenses.map(
    ({ item, total: value }, index) => ({
      id: item.categoryId ?? `${item.categoryName}-${index}`,
      name: item.categoryName || 'Sem categoria',
      color:
        (item.categoryId && colorsById[item.categoryId]) ||
        FALLBACK_COLORS[index % FALLBACK_COLORS.length],
      total: value,
      paid: item.total,
      unpaid: item.unpaidAmount || 0,
      percentage: (value / total) * 100,
    })
  );

  if (mapped.length <= maxItems) return { total, categories: mapped };

  const head = mapped.slice(0, maxItems - 1);
  const rest = mapped.slice(maxItems - 1);
  const restTotal = rest.reduce((sum, c) => sum + c.total, 0);

  return {
    total,
    categories: [
      ...head,
      {
        id: 'others',
        name: `Outras (${rest.length})`,
        color: 'var(--color-category-8)',
        total: restTotal,
        paid: rest.reduce((sum, c) => sum + c.paid, 0),
        unpaid: rest.reduce((sum, c) => sum + c.unpaid, 0),
        percentage: (restTotal / total) * 100,
      },
    ],
  };
};
