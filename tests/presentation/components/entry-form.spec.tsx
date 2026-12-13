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
    expect(
      screen.getByText(
        'Não é possível alterar o parcelamento depois que uma fatura foi paga'
      )
    ).toBeInTheDocument();
  });
});
