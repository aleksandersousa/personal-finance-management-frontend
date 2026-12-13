import { splitInstallmentAmounts } from '@/domain/installment-amounts';

describe('splitInstallmentAmounts', () => {
  it('splits an even total across three installments', () => {
    expect(splitInstallmentAmounts(300, 3)).toEqual([100, 100, 100]);
  });

  it('puts the remainder on the last installment', () => {
    expect(splitInstallmentAmounts(100, 3)).toEqual([33, 33, 34]);
  });

  it('returns the total when the count is one', () => {
    expect(splitInstallmentAmounts(250, 1)).toEqual([250]);
  });

  it('rejects a non-positive count', () => {
    expect(() => splitInstallmentAmounts(100, 0)).toThrow(
      'Installment count must be a positive integer'
    );
  });
});
