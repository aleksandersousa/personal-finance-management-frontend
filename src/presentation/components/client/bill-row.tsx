'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowsClockwiseIcon,
  CaretRightIcon,
  CheckIcon,
  CircleNotchIcon,
  CreditCardIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import {
  describeDue,
  getBillStatus,
  type Bill,
  type BillStatus,
} from '@/presentation/helpers/bills';
import { formatShortDate } from '@/presentation/helpers/month';
import { Money } from '../ui/money';

const dueToneClasses: Record<BillStatus, string> = {
  overdue: 'text-danger font-medium',
  'due-today': 'text-warning font-medium',
  'due-soon': 'text-warning',
  upcoming: 'text-muted-foreground',
  paid: 'text-success',
};

export interface BillRowProps {
  bill: Bill;
  isPending?: boolean;
  onTogglePaid: (bill: Bill, isPaid: boolean) => void;
}

export const BillRow: React.FC<BillRowProps> = ({
  bill,
  isPending = false,
  onTogglePaid,
}) => {
  const status = getBillStatus(bill);
  const actionLabel = bill.isPaid
    ? `Marcar ${bill.description} como não paga`
    : `Marcar ${bill.description} como paga`;

  return (
    <li className='group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-surface-muted/70 sm:px-3'>
      <button
        type='button'
        onClick={() => onTogglePaid(bill, !bill.isPaid)}
        disabled={isPending}
        aria-label={actionLabel}
        aria-pressed={bill.isPaid}
        title={bill.isPaid ? 'Desmarcar pagamento' : 'Marcar como paga'}
        className='relative -m-1.5 flex size-11 shrink-0 items-center justify-center rounded-full disabled:cursor-wait'
      >
        <span
          className={cn(
            'flex size-6 items-center justify-center rounded-full border-2 transition-[background-color,border-color,transform] duration-200 group-active:scale-95',
            bill.isPaid
              ? 'border-success-solid bg-success-solid text-white dark:text-[#04140d]'
              : status === 'overdue'
                ? 'border-danger/60 text-transparent hover:border-success-solid hover:text-success'
                : 'border-input text-transparent hover:border-success-solid hover:text-success'
          )}
        >
          {isPending ? (
            <CircleNotchIcon
              className='size-3.5 animate-spin text-muted-foreground'
              weight='bold'
            />
          ) : (
            <CheckIcon className='size-3.5' weight='bold' />
          )}
        </span>
      </button>

      {bill.kind === 'statement' ? (
        <Link href={`/statements/${bill.id}`} className='min-w-0 flex-1'>
          <p
            className={cn(
              'flex items-center gap-1.5 truncate text-sm font-medium',
              bill.isPaid ? 'text-muted-foreground' : 'text-foreground'
            )}
          >
            <CreditCardIcon className='size-3.5 shrink-0' weight='bold' />
            <span className='truncate'>{bill.description}</span>
            <CaretRightIcon
              className='size-3.5 shrink-0 text-subtle-foreground'
              weight='bold'
            />
          </p>
          <p className='mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground'>
            <span className={cn('whitespace-nowrap', dueToneClasses[status])}>
              {bill.isPaid
                ? `Vencia ${formatShortDate(bill.dueDate)}`
                : describeDue(bill)}
            </span>
          </p>
        </Link>
      ) : (
        <div className='min-w-0 flex-1'>
          <p
            className={cn(
              'truncate text-sm font-medium',
              bill.isPaid ? 'text-muted-foreground' : 'text-foreground'
            )}
          >
            {bill.description}
          </p>
          <p className='mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground'>
            {bill.categoryName && (
              <>
                <span
                  aria-hidden='true'
                  className='size-2 shrink-0 rounded-full'
                  style={{
                    backgroundColor:
                      bill.categoryColor ?? 'var(--color-category-8)',
                  }}
                />
                <span className='truncate'>{bill.categoryName}</span>
                <span aria-hidden='true'>·</span>
              </>
            )}
            <span className={cn('whitespace-nowrap', dueToneClasses[status])}>
              {bill.isPaid
                ? `Vencia ${formatShortDate(bill.dueDate)}`
                : describeDue(bill)}
            </span>
            {bill.isRecurring && (
              <ArrowsClockwiseIcon
                className='size-3 shrink-0'
                weight='bold'
                aria-label='Recorrente'
              />
            )}
          </p>
        </div>
      )}

      <Money
        cents={bill.amount}
        className={cn(
          'text-sm font-semibold',
          bill.isPaid ? 'text-muted-foreground' : 'text-foreground'
        )}
      />
    </li>
  );
};
