import type {
  CategoryBreakdownItemModel,
  MonthlySummaryModel,
  OpenExpenseItemModel,
} from '@/domain/models';
import {
  buildAlerts,
  buildCategorySpending,
  buildPaidBills,
  buildUnpaidBills,
  describeDue,
  getBillStatus,
  type Bill,
} from '@/presentation/helpers/bills';

const utc = (day: number) => `2026-06-${String(day).padStart(2, '0')}T00:00:00.000Z`;

const bill = (overrides: Partial<Bill> = {}): Bill => ({
  id: 'bill-1',
  description: 'Conta',
  amount: 100,
  dueDate: utc(15),
  categoryName: null,
  categoryColor: null,
  isRecurring: false,
  isPaid: false,
  fromPreviousMonth: false,
  kind: 'entry',
  ...overrides,
});

const openExpense = (
  overrides: Partial<OpenExpenseItemModel> = {}
): OpenExpenseItemModel => ({
  id: 'exp-1',
  description: 'Conta',
  amount: 100,
  dueDate: utc(20),
  categoryName: 'Moradia',
  recurrenceId: null,
  ...overrides,
});

const expenseCategory = (
  overrides: Partial<CategoryBreakdownItemModel> = {}
): CategoryBreakdownItemModel => ({
  categoryId: 'cat-1',
  categoryName: 'Moradia',
  type: 'EXPENSE',
  total: 100,
  count: 1,
  unpaidAmount: 0,
  ...overrides,
});

describe('bills helpers', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 15, 15, 30, 0, 0));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('getBillStatus', () => {
    it('classifies unpaid bills by days until due', () => {
      expect(getBillStatus(bill({ dueDate: utc(15) }))).toBe('due-today');
      expect(getBillStatus(bill({ dueDate: utc(16) }))).toBe('due-soon');
      expect(getBillStatus(bill({ dueDate: utc(18) }))).toBe('due-soon');
      expect(getBillStatus(bill({ dueDate: utc(19) }))).toBe('upcoming');
      expect(getBillStatus(bill({ dueDate: utc(11) }))).toBe('overdue');
    });

    it('returns paid when the bill is paid regardless of due date', () => {
      const status = getBillStatus(bill({ dueDate: utc(11), isPaid: true }));

      expect(status).toBe('paid');
    });
  });

  describe('describeDue', () => {
    it('prefers paid copy over the due date', () => {
      const copy = describeDue(bill({ dueDate: utc(11), isPaid: true }));

      expect(copy).toBe('Pago');
    });

    it('describes overdue, today, and upcoming due dates', () => {
      expect(describeDue(bill({ dueDate: utc(11) }))).toBe('Atrasada há 4 dias');
      expect(describeDue(bill({ dueDate: utc(14) }))).toBe('Venceu ontem');
      expect(describeDue(bill({ dueDate: utc(15) }))).toBe('Vence hoje');
      expect(describeDue(bill({ dueDate: utc(16) }))).toBe('Vence amanhã');
      expect(describeDue(bill({ dueDate: utc(19) }))).toBe('Vence em 4 dias');
      expect(describeDue(bill({ dueDate: utc(23) }))).toBe('Vence em 8 dias');
    });
  });

  describe('buildAlerts', () => {
    it('groups bills by due date and ignores day 8', () => {
      const unpaid = [
        bill({ id: 'overdue', dueDate: utc(11), amount: 10 }),
        bill({ id: 'today', dueDate: utc(15), amount: 20 }),
        bill({ id: 'soon-1', dueDate: utc(16), amount: 30 }),
        bill({ id: 'soon-3', dueDate: utc(18), amount: 40 }),
        bill({ id: 'up-4', dueDate: utc(19), amount: 50 }),
        bill({ id: 'up-7', dueDate: utc(22), amount: 60 }),
        bill({ id: 'day-8', dueDate: utc(23), amount: 70 }),
      ];

      const alerts = buildAlerts(unpaid);

      expect(alerts.upcoming.bills.map(item => item.id)).toEqual(['up-4', 'up-7']);
      expect(alerts.upcoming.count).toBe(2);
      expect(alerts.upcoming.amount).toBe(110);
      expect(alerts.overdue.bills.map(item => item.id)).toEqual(['overdue']);
      expect(alerts.dueToday.bills.map(item => item.id)).toEqual(['today']);
      expect(alerts.dueSoon.bills.map(item => item.id)).toEqual(['soon-1', 'soon-3']);
      expect(
        [
          ...alerts.overdue.bills,
          ...alerts.dueToday.bills,
          ...alerts.dueSoon.bills,
          ...alerts.upcoming.bills,
        ].map(item => item.id)
      ).not.toContain('day-8');
      expect(alerts.attentionCount).toBe(4);
      expect(alerts.overdue.count).toBe(1);
      expect(alerts.overdue.amount).toBe(10);
      expect(alerts.dueToday.count).toBe(1);
      expect(alerts.dueToday.amount).toBe(20);
      expect(alerts.dueSoon.count).toBe(2);
      expect(alerts.dueSoon.amount).toBe(70);
    });
  });

  describe('buildUnpaidBills', () => {
    it('returns an empty list when openExpenses is missing', () => {
      const bills = buildUnpaidBills({} as MonthlySummaryModel);

      expect(bills).toEqual([]);
    });

    it('maps unpaid expenses with colors, recurrence, kind, and due-date order', () => {
      const dueDate = new Date('2026-06-10T12:00:00.000Z');
      const summary = {
        openExpenses: {
          overdue: [
            openExpense({
              id: 'late',
              dueDate: utc(20),
              categoryName: 'Moradia',
              recurrenceId: 'rec-1',
            }),
          ],
          currentMonth: [
            openExpense({
              id: 'current',
              dueDate,
              categoryName: null,
              kind: 'statement',
            }),
            openExpense({
              id: 'unknown-cat',
              dueDate: utc(21),
              categoryName: 'Outro',
            }),
          ],
        },
      } as MonthlySummaryModel;

      const bills = buildUnpaidBills(summary, { Moradia: '#ff0000' });

      expect(bills.map(item => item.id)).toEqual(['current', 'late', 'unknown-cat']);
      expect(bills[0].fromPreviousMonth).toBe(false);
      expect(bills[0].kind).toBe('statement');
      expect(bills[0].dueDate).toBe(dueDate.toISOString());
      expect(bills[0].categoryColor).toBe(null);
      expect(bills[1].fromPreviousMonth).toBe(true);
      expect(bills[1].isRecurring).toBe(true);
      expect(bills[1].categoryColor).toBe('#ff0000');
      expect(bills[1].kind).toBe('entry');
      expect(bills[2].categoryColor).toBe(null);
      expect(bills.every(item => item.isPaid)).toBe(false);
    });
  });

  describe('buildPaidBills', () => {
    it('defaults to an empty list', () => {
      expect(buildPaidBills()).toEqual([]);
    });

    it('marks items as paid in the current month ordered by due date', () => {
      const items = [
        openExpense({ id: 'later', dueDate: utc(22) }),
        openExpense({ id: 'sooner', dueDate: utc(16) }),
      ];

      const bills = buildPaidBills(items);

      expect(bills.map(item => item.id)).toEqual(['sooner', 'later']);
      expect(bills.every(item => item.isPaid)).toBe(true);
      expect(bills.every(item => item.fromPreviousMonth)).toBe(false);
    });
  });

  describe('buildCategorySpending', () => {
    it('returns zero when there are no positive expenses', () => {
      expect(
        buildCategorySpending(
          [
            expenseCategory({
              type: 'INCOME',
              total: 900,
              unpaidAmount: 0,
            }),
          ],
          {}
        )
      ).toEqual({ total: 0, categories: [] });
      expect(
        buildCategorySpending(
          [expenseCategory({ total: 0, unpaidAmount: 0 })],
          {}
        )
      ).toEqual({ total: 0, categories: [] });
    });

    it('includes unpaid amount when paid total is zero', () => {
      const result = buildCategorySpending(
        [expenseCategory({ total: 0, unpaidAmount: 50 })],
        {}
      );

      expect(result.total).toBe(50);
      expect(result.categories[0].total).toBe(50);
      expect(result.categories[0].paid).toBe(0);
      expect(result.categories[0].unpaid).toBe(50);
    });

    it('buckets leftover categories when there are more than maxItems', () => {
      const amounts = [700, 600, 500, 400, 300, 200, 100];
      const items = [
        ...amounts.map((total, index) =>
          expenseCategory({
            categoryId: `cat-${index}`,
            categoryName: `Cat ${index}`,
            total,
            unpaidAmount: 0,
          })
        ),
        expenseCategory({
          type: 'INCOME',
          categoryId: 'income',
          categoryName: 'Salário',
          total: 9999,
        }),
      ];

      const result = buildCategorySpending(items, {}, 6);

      expect(result.total).toBe(2800);
      expect(result.categories).toHaveLength(6);
      expect(result.categories.slice(0, 5).map(item => item.total)).toEqual([
        700, 600, 500, 400, 300,
      ]);
      const others = result.categories[5];
      expect(others.id).toBe('others');
      expect(others.name).toBe('Outras (2)');
      expect(others.total).toBe(300);
      expect(others.percentage).toBe((300 / 2800) * 100);
      expect(others.color).toBe('var(--color-category-8)');
      expect(others.paid).toBe(300);
      expect(others.unpaid).toBe(0);
    });

    it('does not create an others bucket for exactly maxItems expenses', () => {
      const items = [700, 600, 500, 400, 300, 200].map((total, index) =>
        expenseCategory({
          categoryId: `cat-${index}`,
          categoryName: `Cat ${index}`,
          total,
        })
      );

      const result = buildCategorySpending(items, {}, 6);

      expect(result.categories).toHaveLength(6);
      expect(result.categories.some(item => item.id === 'others')).toBe(false);
    });

    it('falls back to name, generated id, mapped color, and palette color', () => {
      const items = [
        expenseCategory({
          categoryId: 'mapped',
          categoryName: 'Alimentação',
          total: 80,
        }),
        {
          categoryId: undefined as unknown as string,
          categoryName: '',
          type: 'EXPENSE' as const,
          total: 40,
          count: 1,
          unpaidAmount: 0,
        },
        expenseCategory({
          categoryId: 'plain',
          categoryName: 'Transporte',
          total: 20,
        }),
      ];

      const result = buildCategorySpending(items, { mapped: '#abc' });

      expect(result.categories[0].color).toBe('#abc');
      expect(result.categories[1].name).toBe('Sem categoria');
      expect(result.categories[1].id).toBe('-1');
      expect(result.categories[1].color).toBe('var(--color-category-2)');
      expect(result.categories[2].color).toBe('var(--color-category-3)');
      expect(result.categories[0].paid).toBe(80);
      expect(result.categories[0].unpaid).toBe(0);
    });
  });
});
