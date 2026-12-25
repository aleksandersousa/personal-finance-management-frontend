import { entryFormSchema } from '@/infra/validation/entry-form-schema';

const validBase = {
  description: 'Notebook',
  amount: 100,
  categoryId: 'cat-1',
  issueDate: new Date(2026, 2, 1),
  dueDate: new Date(2026, 2, 10),
};

describe('entryFormSchema categoryId', () => {
  it('reports an empty category in Portuguese', () => {
    const result = entryFormSchema.safeParse({ ...validBase, categoryId: '' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('Categoria é obrigatória');
  });

  it('reports a null category in Portuguese', () => {
    const result = entryFormSchema.safeParse({
      ...validBase,
      categoryId: null,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('Categoria é obrigatória');
  });

  it('never leaks an English default message', () => {
    const result = entryFormSchema.safeParse({ ...validBase, categoryId: '' });

    expect(JSON.stringify(result.error?.issues)).not.toContain('Invalid input');
  });

  it('accepts a selected category', () => {
    const parsed = entryFormSchema.parse({ ...validBase, categoryId: 'cat-1' });

    expect(parsed.categoryId).toBe('cat-1');
  });
});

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
