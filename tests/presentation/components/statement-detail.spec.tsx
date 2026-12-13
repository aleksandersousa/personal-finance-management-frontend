jest.mock('react', () => {
  const React = jest.requireActual('react');
  return { ...React, version: '19.2.3' };
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import { StatementDetail } from '@/presentation/components/client/statement-detail';
import type { StatementModel } from '@/domain/models';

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

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn(), push: jest.fn() }),
}));

jest.mock('@/presentation/actions', () => ({
  toggleStatementPaymentStatusAction: jest.fn(),
}));

const statement: StatementModel = {
  id: 'st-1',
  accountId: 'acc-1',
  accountName: 'Nubank',
  userId: 'user-1',
  periodStart: new Date(2026, 2, 4),
  periodEnd: new Date(2026, 3, 3),
  dueDate: new Date(2026, 3, 10),
  status: 'OPEN',
  paidAt: null,
  amount: 3333,
  entries: [
    {
      id: 'e-1',
      description: 'Notebook',
      amount: 3333,
      issueDate: new Date(2026, 2, 1),
      categoryId: 'cat-1',
      categoryName: 'Casa',
      categoryColor: '#000',
      installmentNumber: 1,
      installmentCount: 3,
    },
  ],
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('StatementDetail installments', () => {
  it('shows n/N and Em aberto on an unpaid fatura purchase', () => {
    render(<StatementDetail statement={statement} />);

    expect(screen.getByText(/Notebook/)).toBeInTheDocument();
    expect(screen.getByText(/1\/3/)).toBeInTheDocument();
    expect(screen.getByText('Em aberto')).toBeInTheDocument();
  });

  it('shows Paga when the fatura is paid', () => {
    render(
      <StatementDetail statement={{ ...statement, status: 'PAID' }} />
    );

    expect(screen.getAllByText('Paga').length).toBeGreaterThan(0);
  });
});
