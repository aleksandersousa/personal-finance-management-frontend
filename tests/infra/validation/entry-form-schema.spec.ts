import { entryFormSchema } from '@/infra/validation/entry-form-schema';

const validBase = {
  description: 'Notebook',
  amount: 100,
  categoryId: 'cat-1',
  issueDate: new Date(2026, 2, 1),
  dueDate: new Date(2026, 2, 10),
};

describe('entryFormSchema installmentCount', () => {
  it('accepts 1 to 36 when a card is selected', () => {
    const parsed = entryFormSchema.parse({
      ...validBase,
      accountId: 'acc-1',
      installmentCount: 3,
    });

    expect(parsed.installmentCount).toBe(3);
  });

  it('rejects a count above 36', () => {
    const result = entryFormSchema.safeParse({
      ...validBase,
      accountId: 'acc-1',
      installmentCount: 37,
    });

    expect(result.success).toBe(false);
  });

  it('rejects installments without a credit card', () => {
    const result = entryFormSchema.safeParse({
      ...validBase,
      installmentCount: 3,
    });

    expect(result.success).toBe(false);
  });
});
