jest.mock('react', () => {
  const React = jest.requireActual('react');
  return { ...React, version: '19.2.3' };
});

import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EntryForm } from '@/presentation/components/client/entry-form';
import type { AccountModel, CategoryModel } from '@/domain/models';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

const category: CategoryModel = {
  id: 'cat-1',
  name: 'Casa',
  type: 'EXPENSE',
  color: '#000',
  icon: 'house',
  isDefault: false,
  userId: 'user-1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const account: AccountModel = {
  id: 'acc-1',
  userId: 'user-1',
  name: 'Nubank',
  type: 'CREDIT_CARD',
  closingDay: 3,
  dueDay: 10,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const normalizeMoney = (value: string) =>
  value.replace(/\u00a0/g, ' ').replace(/[\u202f\u2009]/g, ' ');

describe('EntryForm installments', () => {
  it('shows Parcelas after a credit card is selected', () => {
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{ accountId: account.id }}
        onSubmit={jest.fn()}
      />
    );

    expect(screen.getByLabelText('Parcelas')).toBeInTheDocument();
  });

  it('hides Parcelas for income', async () => {
    const user = userEvent.setup();
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{ accountId: account.id }}
        onSubmit={jest.fn()}
      />
    );

    await user.click(screen.getByRole('radio', { name: 'Receita' }));

    expect(screen.queryByLabelText('Parcelas')).not.toBeInTheDocument();
  });

  it('previews 3x de the first parcela amount', async () => {
    const user = userEvent.setup();
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{ accountId: account.id, amount: '100,00' }}
        onSubmit={jest.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('Parcelas'), {
      target: { value: '3' },
    });

    expect(
      normalizeMoney(screen.getByText(/3x de/).textContent ?? '')
    ).toContain('3x de R$ 33,33 (última R$ 33,34)');
  });

  it('submits installmentCount when greater than 1', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '100,00',
          description: 'Notebook',
          categoryId: category.id,
        }}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText('Parcelas'), {
      target: { value: '3' },
    });
    await user.click(screen.getByRole('button', { name: 'Adicionar compra' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ installmentCount: 3 }),
      expect.anything()
    );
  });

  it('submits installmentCount 1 when the user reduces the parcelas', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(
      <EntryForm
        mode='edit'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '33,33',
          description: 'Notebook',
          categoryId: category.id,
          installmentCount: 3,
        }}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText('Parcelas'), {
      target: { value: '1' },
    });
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ installmentCount: 1 }),
      expect.anything()
    );
  });

  it('shows the missing category in Portuguese and does not submit', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '100,00',
          description: 'Notebook',
        }}
        onSubmit={onSubmit}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Adicionar compra' }));

    expect(screen.getByText('Categoria é obrigatória')).toBeInTheDocument();
    expect(screen.queryByText(/Invalid input/)).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('previews the next invoice for a purchase on the closing day', () => {
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          issueDate: new Date(2026, 2, 3),
        }}
        onSubmit={jest.fn()}
      />
    );

    expect(screen.getByText(/Vence em 10 de abril/)).toBeInTheDocument();
  });

  it('states that closing-day purchases go to the next invoice', () => {
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        onSubmit={jest.fn()}
      />
    );

    expect(screen.getByText(/próxima fatura/)).toBeInTheDocument();
    expect(screen.queryByText(/nessa fatura/)).not.toBeInTheDocument();
  });

  it('lets the user clear the parcelas field before typing a new value', () => {
    render(
      <EntryForm
        mode='edit'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '33,33',
          description: 'Notebook',
          categoryId: category.id,
          installmentCount: 1,
        }}
        onSubmit={jest.fn()}
      />
    );

    const input = screen.getByLabelText('Parcelas') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '' } });
    expect(input.value).toBe('');

    fireEvent.change(input, { target: { value: '2' } });
    expect(input.value).toBe('2');
  });

  it('submits 1 when the parcelas field is left empty', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '100,00',
          description: 'Notebook',
          categoryId: category.id,
        }}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText('Parcelas'), {
      target: { value: '' },
    });
    await user.click(screen.getByRole('button', { name: 'Adicionar compra' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ installmentCount: 1 }),
      expect.anything()
    );
  });

  it('keeps the existing range message for 37', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '100,00',
          description: 'Notebook',
          categoryId: category.id,
        }}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText('Parcelas'), {
      target: { value: '37' },
    });
    await user.click(screen.getByRole('button', { name: 'Adicionar compra' }));

    expect(
      screen.getByText('Parcelas deve ser no máximo 36')
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps the field to digits and documents what an invalid entry does', () => {
    render(
      <EntryForm
        mode='create'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '100,00',
          description: 'Notebook',
          categoryId: category.id,
        }}
        onSubmit={jest.fn()}
      />
    );

    const input = screen.getByLabelText('Parcelas') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '2.5' } });
    expect(input.value).toBe('25');
    expect(input.value).toMatch(/^\d*$/);

    // type='number' reports '' for an invalid value, so a stray 'e' clears the
    // field instead of being stripped. Accepted trade-off of keeping the
    // numeric input; pinned here so a change in behavior is noticed.
    fireEvent.change(input, { target: { value: '3e' } });
    expect(input.value).toBe('');

    fireEvent.change(input, { target: { value: '1e1' } });
    expect(input.value).toBe('11');

    expect(screen.queryByText(/Invalid input/)).not.toBeInTheDocument();
  });

  it('resets the parcelas draft when the card is cleared', async () => {
    const user = userEvent.setup();
    const originalPointerCapture = Element.prototype.hasPointerCapture;
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.hasPointerCapture = jest.fn().mockReturnValue(false);
    Element.prototype.scrollIntoView = jest.fn();

    try {
      render(
        <EntryForm
          mode='create'
          categories={[category]}
          accounts={[account]}
          initialValues={{
            accountId: account.id,
            amount: '100,00',
            description: 'Notebook',
            categoryId: category.id,
            installmentCount: 3,
          }}
          onSubmit={jest.fn()}
        />
      );

      expect(screen.getByLabelText('Parcelas')).toHaveValue(3);

      await user.click(screen.getByLabelText('Cartão de crédito'));
      await user.click(screen.getByRole('option', { name: 'Nenhum' }));
      await user.click(screen.getByLabelText('Cartão de crédito'));
      await user.click(screen.getByRole('option', { name: account.name }));

      expect(screen.getByLabelText('Parcelas')).toHaveValue(1);
    } finally {
      Element.prototype.hasPointerCapture = originalPointerCapture;
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it('locks amount and parcelas when a fatura was paid', () => {
    render(
      <EntryForm
        mode='edit'
        categories={[category]}
        accounts={[account]}
        initialValues={{
          accountId: account.id,
          amount: '33,33',
          description: 'Notebook',
          categoryId: category.id,
          isPaid: true,
          installmentCount: 3,
        }}
        onSubmit={jest.fn()}
      />
    );

    expect(screen.getByLabelText(/Valor/)).toBeDisabled();
    expect(screen.getByLabelText('Parcelas')).toBeDisabled();
    expect(screen.getByLabelText('Parcelas')).toHaveValue(3);
    expect(
      screen.getByText(
        'Não é possível alterar o parcelamento depois que uma fatura foi paga'
      )
    ).toBeInTheDocument();
  });
});
