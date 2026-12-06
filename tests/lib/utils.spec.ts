import {
  cn,
  formatCurrency,
  formatCurrencyInput,
  formatDate,
  parseCurrencyInput,
} from '@/lib/utils';

const money = (value: string) => value.replace(/[\u00a0\u202f\u2009\u2007\ufeff]/g, ' ');

describe('utils', () => {
  describe('cn', () => {
    it('merges conflicting tailwind classes', () => {
      expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
    });

    it('ignores falsy class values', () => {
      expect(cn('text-sm', false, null, 'font-bold')).toBe('text-sm font-bold');
    });
  });

  describe('formatDate', () => {
    it('formats UTC dates as dd/mm/yyyy', () => {
      expect(formatDate('2026-03-05T00:30:00.000Z')).toBe('05/03/2026');
      expect(formatDate('2026-12-15T00:00:00.000Z')).toBe('15/12/2026');
      expect(formatDate(new Date(Date.UTC(9, 11, 15)))).toBe('15/12/1909');
      const yearNine = new Date(Date.UTC(2009, 11, 15));
      jest.spyOn(yearNine, 'getUTCFullYear').mockReturnValue(9);
      expect(formatDate(yearNine)).toBe('15/12/09');
    });

    it('returns Data inválida for invalid dates', () => {
      expect(formatDate('invalid')).toBe('Data inválida');
      expect(formatDate(new Date(Number.NaN))).toBe('Data inválida');
    });
  });

  describe('formatCurrency', () => {
    it('formats cent amounts in pt-BR', () => {
      expect(money(formatCurrency(0))).toBe('R$ 0,00');
      expect(money(formatCurrency(1))).toBe('R$ 0,01');
      expect(money(formatCurrency(100))).toBe('R$ 1,00');
      expect(money(formatCurrency(123456))).toBe('R$ 1.234,56');
      expect(money(formatCurrency(-50))).toBe('-R$ 0,50');
    });
  });

  describe('formatCurrencyInput', () => {
    it('formats digit strings as currency input', () => {
      expect(formatCurrencyInput('')).toBe('');
      expect(formatCurrencyInput('abc')).toBe('');
      expect(formatCurrencyInput('1')).toBe('0,01');
      expect(formatCurrencyInput('1234')).toBe('12,34');
      expect(formatCurrencyInput('1.234,56')).toBe('1.234,56');
    });
  });

  describe('parseCurrencyInput', () => {
    it('parses formatted currency into reais', () => {
      expect(parseCurrencyInput('')).toBe(0);
      expect(parseCurrencyInput('1.234,56')).toBe(1234.56);
      expect(parseCurrencyInput('0,10')).toBe(0.1);
    });
  });
});
