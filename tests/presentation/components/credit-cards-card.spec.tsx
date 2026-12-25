jest.mock('react', () => {
  const React = jest.requireActual('react');
  return { ...React, version: '19.2.3' };
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreditCardsCard } from '@/presentation/components/client/credit-cards-card';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn(), push: jest.fn() }),
}));

jest.mock('@/presentation/actions', () => ({
  addAccountAction: jest.fn(),
  updateAccountAction: jest.fn(),
  deleteAccountAction: jest.fn(),
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

describe('CreditCardsCard', () => {
  it('states that closing-day purchases go to the next invoice', async () => {
    const user = userEvent.setup();
    render(<CreditCardsCard accounts={[]} />);

    await user.click(screen.getByRole('button', { name: 'Novo cartão' }));

    expect(
      screen.getByText(
        'Fechamento e vencimento definem em qual fatura cada compra entra.'
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/próxima fatura/)).toBeInTheDocument();
    expect(screen.queryByText(/nessa fatura/)).not.toBeInTheDocument();
  });
});
