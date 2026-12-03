'use client';

import React, { useState, useTransition } from 'react';
import { ArrowsClockwiseIcon, TrashIcon } from '@phosphor-icons/react';
import type { EntryModel } from '@/domain/models/entry';
import { formatDate } from '@/lib/utils';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { SwitchField } from '../ui/switch';
import { Money } from '../ui/money';

export interface DeleteEntryModalProps {
  entry: EntryModel;
  isOpen: boolean;
  onClose: () => void;
  onDelete: (deleteAllOccurrences: boolean) => Promise<void>;
}

export const DeleteEntryModal: React.FC<DeleteEntryModalProps> = ({
  entry,
  isOpen,
  onClose,
  onDelete,
}) => {
  const [deleteAllOccurrences, setDeleteAllOccurrences] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  const handleConfirm = () => {
    setError('');
    startTransition(async () => {
      try {
        await onDelete(deleteAllOccurrences);
      } catch (err) {
        console.error('Error deleting entry:', err);
        setError('Não foi possível excluir. Tente novamente.');
      }
    });
  };

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return;
    setDeleteAllOccurrences(false);
    setError('');
    onClose();
  };

  const isIncome = entry.entryType === 'INCOME';

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <span className='mb-2 flex size-11 items-center justify-center rounded-2xl bg-danger-soft text-danger'>
            <TrashIcon className='size-5' weight='bold' />
          </span>
          <DialogTitle>Excluir transação?</DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>

        <div className='flex items-center justify-between gap-3 rounded-2xl bg-surface-muted px-4 py-3'>
          <div className='min-w-0'>
            <p className='truncate text-sm font-medium text-foreground'>
              {entry.description}
            </p>
            <p className='text-xs text-muted-foreground'>
              {entry.categoryName ?? 'Sem categoria'} ·{' '}
              {formatDate(entry.dueDate)}
            </p>
          </div>
          <Money
            cents={entry.amount}
            sign={isIncome ? 'plus' : 'none'}
            className={
              isIncome
                ? 'text-sm font-semibold text-success'
                : 'text-sm font-semibold'
            }
          />
        </div>

        {entry.recurrenceId && (
          <SwitchField
            checked={deleteAllOccurrences}
            onCheckedChange={setDeleteAllOccurrences}
            disabled={isPending}
            icon={<ArrowsClockwiseIcon weight='bold' />}
            label='Excluir também as próximas'
            description='Esta transação se repete todo mês.'
          />
        )}

        {error && (
          <p
            role='alert'
            className='rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger'
          >
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            variant='ghost'
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button
            variant='danger'
            onClick={handleConfirm}
            isLoading={isPending}
            loadingText='Excluindo...'
          >
            Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
