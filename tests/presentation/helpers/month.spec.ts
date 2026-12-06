import {
  atLocalNoon,
  daysFromToday,
  formatMonthLabel,
  formatShortDate,
  getCurrentMonth,
  isPendingRecurringIncome,
  isValidMonth,
  shiftMonth,
  toCalendarDate,
  toMonthKey,
} from '@/presentation/helpers/month';

describe('month helpers', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 15, 15, 30, 0, 0));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('formats a date as a month key', () => {
    const date = new Date(2026, 0, 5);

    const key = toMonthKey(date);

    expect(key).toBe('2026-01');
  });

  it('returns the current month from the clock', () => {
    const month = getCurrentMonth();

    expect(month).toBe('2026-06');
  });

  it('accepts YYYY-MM including invalid calendar months', () => {
    expect(isValidMonth('2026-06')).toBe(true);
    expect(isValidMonth('2026-13')).toBe(true);
    expect(isValidMonth('2026-00')).toBe(true);
  });

  it('rejects values that do not match YYYY-MM', () => {
    expect(isValidMonth('2026-6')).toBe(false);
    expect(isValidMonth('2026-06-01')).toBe(false);
    expect(isValidMonth('')).toBe(false);
    expect(isValidMonth(null)).toBe(false);
    expect(isValidMonth(undefined)).toBe(false);
  });

  it('shifts months across year boundaries', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-06', 0)).toBe('2026-06');
  });

  it('formats month labels in pt-BR', () => {
    expect(formatMonthLabel('2026-01')).toBe('Janeiro de 2026');
    expect(formatMonthLabel('2026-03', { withYear: false })).toBe('Março');
  });

  it('builds a local calendar date from UTC components', () => {
    const calendarDate = toCalendarDate('2026-06-15T23:30:00-03:00');

    expect(calendarDate).toEqual(new Date(2026, 5, 16, 0, 0, 0, 0));
    expect(toCalendarDate(new Date('2026-06-15T00:00:00.000Z'))).toEqual(
      new Date(2026, 5, 15, 0, 0, 0, 0)
    );
    expect(daysFromToday('2026-06-15T23:30:00-03:00')).toBe(1);
  });

  it('counts whole days from today using UTC calendar dates', () => {
    expect(daysFromToday('2026-06-15T00:00:00.000Z')).toBe(0);
    expect(daysFromToday('2026-06-16T00:00:00.000Z')).toBe(1);
    expect(daysFromToday('2026-06-18T00:00:00.000Z')).toBe(3);
    expect(daysFromToday('2026-06-19T00:00:00.000Z')).toBe(4);
    expect(daysFromToday('2026-06-22T00:00:00.000Z')).toBe(7);
    expect(daysFromToday('2026-06-23T00:00:00.000Z')).toBe(8);
    expect(daysFromToday('2026-06-14T00:00:00.000Z')).toBe(-1);
    expect(daysFromToday('2026-06-11T00:00:00.000Z')).toBe(-4);
  });

  it('formats short dates without a trailing period', () => {
    expect(formatShortDate('2026-12-06T00:00:00.000Z')).toBe('06 de dez');
    expect(formatShortDate('2026-03-06T15:00:00.000Z')).toBe('06 de mar');
  });

  it('moves a date to local noon on the same calendar day', () => {
    const date = new Date(2026, 5, 15, 23, 45, 0, 0);

    const noon = atLocalNoon(date);

    expect(noon.getFullYear()).toBe(2026);
    expect(noon.getMonth()).toBe(5);
    expect(noon.getDate()).toBe(15);
    expect(noon.getHours()).toBe(12);
    expect(noon.getMinutes()).toBe(0);
    expect(noon.getSeconds()).toBe(0);
    expect(noon.getMilliseconds()).toBe(0);
  });

  it('flags only future recurring income as pending', () => {
    expect(
      isPendingRecurringIncome({
        entryType: 'INCOME',
        recurrenceId: 'rec-1',
        dueDate: '2026-06-16T00:00:00.000Z',
      })
    ).toBe(true);
    expect(
      isPendingRecurringIncome({
        entryType: 'INCOME',
        recurrenceId: 'rec-1',
        dueDate: '2026-06-15T00:00:00.000Z',
      })
    ).toBe(false);
    expect(
      isPendingRecurringIncome({
        entryType: 'INCOME',
        recurrenceId: 'rec-1',
        dueDate: '2026-06-14T00:00:00.000Z',
      })
    ).toBe(false);
    expect(
      isPendingRecurringIncome({
        entryType: 'EXPENSE',
        recurrenceId: 'rec-1',
        dueDate: '2026-06-16T00:00:00.000Z',
      })
    ).toBe(false);
    expect(
      isPendingRecurringIncome({
        entryType: 'INCOME',
        dueDate: '2026-06-16T00:00:00.000Z',
      })
    ).toBe(false);
  });
});
