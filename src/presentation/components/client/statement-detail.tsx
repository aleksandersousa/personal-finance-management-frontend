'use client';

import React, { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  CreditCardIcon,
} from '@phosphor-icons/react';
import type { StatementModel } from '@/domain/models';
import { formatInstallmentLabel } from '@/domain/format-installment-label';
import { toggleStatementPaymentStatusAction } from '@/presentation/actions';
import { describeDue, getBillStatus } from '@/presentation/helpers/bills';
import { formatShortDate, toCalendarDate } from '@/presentation/helpers/month';
import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Money } from '../ui/money';
import { EmptyState } from '../ui/empty-state';

const formatLongDate = (value: Date | string) =>
  toCalendarDate(value).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const StatementDetail: React.FC<{ statement: StatementModel }> = ({
  statement,
}) => {
  const router = useRouter();
  const [isPending, startToggle] = useTransition();
  const isPaid = statement.status === 'PAID';
  const dueDate = toCalendarDate(statement.dueDate).toISOString();
  const billLike = {
    id: statement.id,
    description: `Fatura ${statement.accountName ?? 'cartão'}`,
    amount: statement.amount,
    dueDate,
    categoryName: null,
    categoryColor: null,
    isRecurring: false,
    isPaid,
    fromPreviousMonth: false,
    kind: 'statement' as const,
  };
  const status = getBillStatus(billLike);

  const setPaid = (next: boolean) => {
    startToggle(async () => {
      const result = await toggleStatementPaymentStatusAction({
        statementId: statement.id,
        isPaid: next,
      });
      if (!result.success) {
        toast.error('Não foi possível atualizar a fatura');
        return;
      }
      toast.success(next ? 'Fatura paga' : 'Fatura voltou para “a pagar”', {
        description: `${billLike.description} · ${formatCurrency(statement.amount)}`,
      });
      router.refresh();
    });
  };

  return (
    <div className='mx-auto max-w-2xl space-y-5'>
      <Link
        href='/dashboard'
        className='inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
      >
        <ArrowLeftIcon className='size-4' weight='bold' />
        Contas do mês
      </Link>

      <header className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <p className='text-sm font-medium text-muted-foreground'>
            {statement.accountName ?? 'Cartão'}
          </p>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
            Fatura {statement.accountName ?? ''}
          </h1>
          <p className='mt-1 text-sm text-muted-foreground'>
            {formatLongDate(statement.periodStart)} até{' '}
            {formatLongDate(statement.periodEnd)}
          </p>
        </div>
        <Badge
          variant={
            isPaid ? 'success' : status === 'overdue' ? 'danger' : 'warning'
          }
        >
          {isPaid ? 'Paga' : describeDue(billLike)}
        </Badge>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Resumo</CardTitle>
        </CardHeader>
        <CardContent className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <p className='text-sm text-muted-foreground'>Total</p>
            <Money
              cents={statement.amount}
              className='text-2xl font-semibold'
            />
            <p className='mt-1 text-sm text-muted-foreground'>
              Vence {formatLongDate(statement.dueDate)}
            </p>
          </div>
          <Button
            variant={isPaid ? 'outline' : 'success'}
            onClick={() => setPaid(!isPaid)}
            isLoading={isPending}
            disabled={statement.entries.length === 0}
          >
            <CheckCircleIcon weight='bold' />
            {isPaid ? 'Desmarcar pagamento' : 'Pagar fatura'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Compras</CardTitle>
        </CardHeader>
        <CardContent
          className={statement.entries.length === 0 ? undefined : 'p-2 sm:p-3'}
        >
          {statement.entries.length === 0 ? (
            <EmptyState
              className='py-8'
              icon={<CreditCardIcon weight='duotone' />}
              title='Nenhuma compra nesta fatura'
            />
          ) : (
            <ul>
              {statement.entries.map(entry => {
                const installmentLabel = formatInstallmentLabel(
                  entry.installmentNumber,
                  entry.installmentCount
                );
                return (
                  <li key={entry.id}>
                    <Link
                      href={`/entries/${entry.id}/edit`}
                      className='flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-surface-muted/70'
                    >
                      <span
                        aria-hidden='true'
                        className='size-2.5 shrink-0 rounded-full'
                        style={{
                          backgroundColor:
                            entry.categoryColor ?? 'var(--color-category-8)',
                        }}
                      />
                      <div className='min-w-0 flex-1'>
                        <p className='flex items-center gap-2 truncate text-sm font-medium text-foreground'>
                          <span className='truncate'>
                            {entry.description}
                            {installmentLabel ? ` · ${installmentLabel}` : ''}
                          </span>
                          <Badge
                            variant={isPaid ? 'success' : 'warning'}
                            className='shrink-0'
                          >
                            {isPaid ? 'Paga' : 'Em aberto'}
                          </Badge>
                        </p>
                        <p className='mt-0.5 text-xs text-muted-foreground'>
                          {entry.categoryName ?? 'Sem categoria'} ·{' '}
                          {formatShortDate(entry.issueDate)}
                        </p>
                      </div>
                      <Money
                        cents={entry.amount}
                        className='text-sm font-semibold'
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
