import { calculateCreditCardCycle } from '@/domain/credit-card-cycle';

const atLocalNoon = (year: number, monthIndex: number, day: number) =>
  new Date(year, monthIndex, day, 12, 0, 0, 0);

describe('calculateCreditCardCycle', () => {
  it('places a purchase before closing in the current cycle', () => {
    const purchaseDate = new Date(2026, 2, 2);

    const cycle = calculateCreditCardCycle(purchaseDate, 3, 10);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 2, 3));
    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 2, 10));
    expect(cycle.periodStart).toEqual(atLocalNoon(2026, 1, 4));
  });

  it('moves a purchase on the closing day into the next cycle', () => {
    const purchaseDate = new Date(2026, 2, 3, 9, 0, 0);

    const cycle = calculateCreditCardCycle(purchaseDate, 3, 10);

    expect(cycle.periodStart).toEqual(atLocalNoon(2026, 2, 4));
    expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 3, 3));
    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 3, 10));
  });

  it('moves a December closing-day purchase into the next year', () => {
    const cycle = calculateCreditCardCycle(new Date(2026, 11, 3), 3, 10);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2027, 0, 3));
    expect(cycle.dueDate).toEqual(atLocalNoon(2027, 0, 10));
  });

  it('moves a February closing-day purchase to the March statement', () => {
    const cycle = calculateCreditCardCycle(new Date(2026, 1, 28), 28, 10);

    expect(cycle.periodStart).toEqual(atLocalNoon(2026, 2, 1));
    expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 2, 28));
    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 3, 10));
  });

  it('keeps the day before the closing day in the current cycle', () => {
    const cycle = calculateCreditCardCycle(new Date(2026, 1, 27), 28, 10);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 1, 28));
    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 2, 10));
  });

  it('moves the due date two months ahead when due day equals closing day', () => {
    const cycle = calculateCreditCardCycle(new Date(2026, 2, 3), 3, 3);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 3, 3));
    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 4, 3));
  });

  it('moves a purchase after closing into the next cycle', () => {
    const purchaseDate = new Date(2026, 2, 4);

    const cycle = calculateCreditCardCycle(purchaseDate, 3, 10);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 3, 3));
    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 3, 10));
    expect(cycle.periodStart).toEqual(atLocalNoon(2026, 2, 4));
  });

  it('keeps due date in the period-end month when due day is after closing', () => {
    const purchaseDate = new Date(2026, 11, 4);

    const cycle = calculateCreditCardCycle(purchaseDate, 10, 15);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 11, 10));
    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 11, 15));
    expect(cycle.periodStart).toEqual(atLocalNoon(2026, 10, 11));
  });

  it('moves due date to the month after period end when due day is before closing', () => {
    const purchaseDate = new Date(2026, 11, 20);

    const cycle = calculateCreditCardCycle(purchaseDate, 15, 10);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2027, 0, 15));
    expect(cycle.dueDate).toEqual(atLocalNoon(2027, 1, 10));
    expect(cycle.periodStart).toEqual(atLocalNoon(2026, 11, 16));
  });

  it('moves due date to the next month when due day equals closing day', () => {
    const purchaseDate = new Date(2026, 2, 2);

    const cycle = calculateCreditCardCycle(purchaseDate, 3, 3);

    expect(cycle.dueDate).toEqual(atLocalNoon(2026, 3, 3));
  });

  it('rolls the cycle into the next year after a late-year purchase', () => {
    const purchaseDate = new Date(2026, 11, 4);

    const cycle = calculateCreditCardCycle(purchaseDate, 3, 10);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2027, 0, 3));
    expect(cycle.dueDate).toEqual(atLocalNoon(2027, 0, 10));
  });

  it('rolls period start into the previous year', () => {
    const purchaseDate = new Date(2026, 0, 2);

    const cycle = calculateCreditCardCycle(purchaseDate, 3, 10);

    expect(cycle.periodStart).toEqual(atLocalNoon(2025, 11, 4));
  });

  it('overflows February when closing day is 31', () => {
    const purchaseDate = new Date(2025, 1, 10);

    const cycle = calculateCreditCardCycle(purchaseDate, 31, 10);

    expect(cycle.periodEnd).toEqual(atLocalNoon(2025, 2, 3));
    expect(cycle.periodStart).toEqual(atLocalNoon(2025, 2, 4));
    expect(cycle.dueDate).toEqual(atLocalNoon(2025, 3, 10));
  });
});
