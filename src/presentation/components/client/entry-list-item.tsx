'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowDownLeftIcon,
  ArrowsClockwiseIcon,
  CheckIcon,
  CircleNotchIcon,
  CreditCardIcon,
  DotsThreeVerticalIcon,
  PencilSimpleIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import type { EntryModel } from '@/domain/models';
import { formatInstallmentLabel } from '@/domain/format-installment-label';
import { cn, formatCurrency } from '@/lib/utils';
import {
  deleteEntryAction,
  toggleEntryPaidStatusAction,
} from '@/presentation/actions';
import {
  daysFromToday,
  formatShortDate,
  isPendingRecurringIncome,
} from '@/presentation/helpers/month';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Badge } from '../ui/badge';
import { Money } from '../ui/money';
import { DeleteEntryModal } from './delete-entry-modal';

interface EntryListItemProps {
  entry: EntryModel;
  categoryColor?: string | null;
  showActions?: boolean;
  listMonthFilter?: string;
}

export const EntryListItem: React.FC<EntryListItemProps> = ({
  entry,
  categoryColor,
  showActions = true,
  listMonthFilter,
}) => {
  const router = useRouter();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isToggling, startToggle] = useTransition();
  const [isPaid, setIsPaid] = useState(entry.isPaid);

  useEffect(() => {
    setIsPaid(entry.isPaid);
  }, [entry.isPaid]);

  const isIncome = entry.entryType === 'INCOME';
  const isPendingIncome = isPendingRecurringIncome(entry);
  const isCardPurchase = Boolean(entry.statementId);
  const installmentLabel = formatInstallmentLabel(
    entry.installmentNumber,
    entry.installmentCount
  );
  const days = daysFromToday(new Date(entry.dueDate).toISOString());
  const isOverdue = !isIncome && !isPaid && !isCardPurchase && days < 0;

  const editHref = `/entries/${entry.id}/edit${
    listMonthFilter && /^\d{4}-\d{2}$/.test(listMonthFilter)
      ? `?month=${encodeURIComponent(listMonthFilter)}`
      : ''
  }`;

  const setPaid = (next: boolean, silent = false) => {
    setIsPaid(next);
    startToggle(async () => {
      const result = await toggleEntryPaidStatusAction(entry, next);
      if (!result.success) {
        setIsPaid(!next);
        toast.error(result.error || 'Não foi possível atualizar o pagamento');
        return;
      }
      if (!silent) {
        toast.success(next ? 'Conta paga' : 'Conta voltou para “a pagar”', {
          description: `${entry.description} · ${formatCurrency(entry.amount)}`,
          action: { label: 'Desfazer', onClick: () => setPaid(!next, true) },
        });
      }
      router.refresh();
    });
  };

  const handleDelete = async (deleteAllOccurrences: boolean) => {
    await deleteEntryAction(entry.id, deleteAllOccurrences);
    setIsDeleteModalOpen(false);
  };

  return (
    <li className='group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-surface-muted/70 sm:px-3'>
      {isIncome || isCardPurchase ? (
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full',
            isIncome
              ? 'bg-success-soft text-success'
              : 'bg-surface-muted text-muted-foreground'
          )}
          aria-label={isIncome ? 'Receita' : 'Compra no cartão'}
        >
          {isIncome ? (
            <ArrowDownLeftIcon className='size-4' weight='bold' />
          ) : (
            <CreditCardIcon className='size-4' weight='bold' />
          )}
        </span>
      ) : (
        <button
          type='button'
          onClick={() => setPaid(!isPaid)}
          disabled={isToggling}
          aria-pressed={isPaid}
          aria-label={
            isPaid
              ? `Marcar ${entry.description} como não paga`
              : `Marcar ${entry.description} como paga`
          }
          title={isPaid ? 'Desmarcar pagamento' : 'Marcar como paga'}
          className='-m-1.5 flex size-11 shrink-0 items-center justify-center rounded-full disabled:cursor-wait'
        >
          <span
            className={cn(
              'flex size-6 items-center justify-center rounded-full border-2 transition-[background-color,border-color] duration-200',
              isPaid
                ? 'border-success-solid bg-success-solid text-white dark:text-[#04140d]'
                : isOverdue
                  ? 'border-danger/60 text-transparent hover:border-success-solid hover:text-success'
                  : 'border-input text-transparent hover:border-success-solid hover:text-success'
            )}
          >
            {isToggling ? (
              <CircleNotchIcon
                className='size-3.5 animate-spin text-muted-foreground'
                weight='bold'
              />
            ) : (
              <CheckIcon className='size-3.5' weight='bold' />
            )}
          </span>
        </button>
      )}

      <button
        type='button'
        onClick={() => router.push(editHref)}
        className='min-w-0 flex-1 text-left'
      >
        <p className='flex items-center gap-2'>
          <span
            className={cn(
              'truncate text-sm font-medium',
              !isIncome && isPaid ? 'text-muted-foreground' : 'text-foreground'
            )}
          >
            {entry.description}
            {installmentLabel ? ` · ${installmentLabel}` : ''}
          </span>
          {isCardPurchase && (
            <Badge
              variant={isPaid ? 'success' : 'warning'}
              className='shrink-0'
            >
              {isPaid ? 'Paga' : 'Em aberto'}
            </Badge>
          )}
          {isPendingIncome && (
            <Badge variant='neutral' className='shrink-0'>
              A receber
            </Badge>
          )}
          {entry.isFromPreviousMonth && (
            <Badge variant='warning' className='shrink-0'>
              Mês anterior
            </Badge>
          )}
        </p>
        <p className='mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground'>
          <span
            aria-hidden='true'
            className='size-2 shrink-0 rounded-full'
            style={{
              backgroundColor: categoryColor ?? 'var(--color-category-8)',
            }}
          />
          <span className='truncate'>
            {entry.categoryName ?? 'Sem categoria'}
          </span>
          {entry.accountName && (
            <>
              <span aria-hidden='true'>·</span>
              <span className='truncate'>{entry.accountName}</span>
            </>
          )}
          <span aria-hidden='true'>·</span>
          <span
            className={cn(
              'whitespace-nowrap',
              isOverdue && 'font-medium text-danger'
            )}
          >
            {isCardPurchase
              ? formatShortDate(new Date(entry.issueDate).toISOString())
              : `${isOverdue ? 'Venceu ' : isPendingIncome ? 'Recebe ' : ''}${formatShortDate(new Date(entry.dueDate).toISOString())}`}
          </span>
          {entry.recurrenceId && (
            <ArrowsClockwiseIcon
              className='size-3 shrink-0'
              weight='bold'
              aria-label='Recorrente'
            />
          )}
        </p>
      </button>

      <Money
        cents={entry.amount}
        sign={isIncome ? 'plus' : 'none'}
        className={cn(
          'text-sm font-semibold',
          isIncome
            ? isPendingIncome
              ? 'text-muted-foreground'
              : 'text-success'
            : isPaid
              ? 'text-muted-foreground'
              : 'text-foreground'
        )}
      />

      {showActions && (
        <DropdownMenu>
          <DropdownMenuTrigger
            className='-mr-1 flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground data-[state=open]:bg-surface data-[state=open]:text-foreground'
            aria-label={`Ações para ${entry.description}`}
          >
            <DotsThreeVerticalIcon className='size-5' weight='bold' />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuItem onSelect={() => router.push(editHref)}>
              <PencilSimpleIcon />
              Editar
            </DropdownMenuItem>
            {!isIncome && !isCardPurchase && (
              <DropdownMenuItem onSelect={() => setPaid(!isPaid)}>
                <CheckIcon />
                {isPaid ? 'Marcar como não paga' : 'Marcar como paga'}
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              destructive
              onSelect={() => setIsDeleteModalOpen(true)}
            >
              <TrashIcon />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <DeleteEntryModal
        entry={entry}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onDelete={handleDelete}
      />
    </li>
  );
};
