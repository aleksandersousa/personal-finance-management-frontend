jest.mock('react', () => {
  const React = jest.requireActual('react');
  return { ...React, version: '19.2.3' };
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import { EntryListItem } from '@/presentation/components/client/entry-list-item';
import type { EntryModel } from '@/domain/models';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn(), push: jest.fn() }),
}));

jest.mock('@/presentation/actions', () => ({
  deleteEntryAction: jest.fn(),
  toggleEntryPaidStatusAction: jest.fn(),
}));

const entry: EntryModel = {
  id: 'e-1',
  recurrenceId: null,
  userId: 'user-1',
  categoryId: 'cat-1',
  description: 'Notebook',
  amount: 3333,
  issueDate: new Date(2026, 2, 1),
  dueDate: new Date(2026, 3, 10),
  isPaid: false,
  entryType: 'EXPENSE',
  categoryName: 'Casa',
  statementId: 'st-1',
  accountId: 'acc-1',
  accountName: 'Nubank',
  installmentGroupId: 'g-1',
  installmentNumber: 2,
  installmentCount: 12,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('EntryListItem installments', () => {
  it('shows 2/12 and Em aberto for an unpaid card parcela', () => {
    render(<EntryListItem entry={entry} showActions={false} />);

    expect(screen.getByText(/2\/12/)).toBeInTheDocument();
    expect(screen.getByText('Em aberto')).toBeInTheDocument();
  });

  it('hides the Nx label for à vista purchases', () => {
    render(
      <EntryListItem
        entry={{
          ...entry,
          installmentNumber: null,
          installmentCount: null,
        }}
        showActions={false}
      />
    );

    expect(screen.queryByText(/2\/12/)).not.toBeInTheDocument();
  });
});
