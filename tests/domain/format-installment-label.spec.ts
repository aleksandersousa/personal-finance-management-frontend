import { formatInstallmentLabel } from '@/domain/format-installment-label';
import { formatInstallmentPreview } from '@/domain/installment-amounts';

const normalizeMoney = (value: string) =>
  value.replace(/\u00a0/g, ' ').replace(/[\u202f\u2009]/g, ' ');

describe('formatInstallmentLabel', () => {
  it('formats a parcela as n/N', () => {
    expect(formatInstallmentLabel(2, 12)).toBe('2/12');
  });

  it('returns empty when the purchase is à vista', () => {
    expect(formatInstallmentLabel(1, 1)).toBe('');
    expect(formatInstallmentLabel(null, null)).toBe('');
  });
});

describe('formatInstallmentPreview', () => {
  it('shows the first parcela amount in pt-BR', () => {
    expect(normalizeMoney(formatInstallmentPreview(10000, 3))).toBe(
      '3x de R$ 33,33 (última R$ 33,34)'
    );
  });
});
