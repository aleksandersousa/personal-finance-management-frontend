'use client';

import React, { useState, useTransition } from 'react';
import { TrashIcon, WarningIcon } from '@phosphor-icons/react';
import type { CategoryWithStatsModel } from '@/domain/models/category';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

export interface DeleteCategoryModalProps {
  category: CategoryWithStatsModel;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => Promise<void>;
}

export const DeleteCategoryModal: React.FC<DeleteCategoryModalProps> = ({
  category,
  isOpen,
  onClose,
  onDelete,
}) => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!onDelete) return;
    setError('');
    startTransition(async () => {
      try {
        await onDelete();
      } catch (err) {
        console.error('Error deleting category:', err);
        setError('Não foi possível excluir. Tente novamente.');
      }
    });
  };

  const handleOpenChange = (open: boolean) => {
    if (open || isPending) return;
    setError('');
    onClose();
  };

  const count = category.entriesCount ?? 0;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <span className='mb-2 flex size-11 items-center justify-center rounded-2xl bg-danger-soft text-danger'>
            <TrashIcon className='size-5' weight='bold' />
          </span>
          <DialogTitle>Excluir “{category.name}”?</DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>

        {count > 0 && (
          <div className='flex items-start gap-3 rounded-2xl bg-warning-soft px-4 py-3 text-sm text-warning'>
            <WarningIcon className='mt-0.5 size-4 shrink-0' weight='bold' />
            <p>
              {count} {count === 1 ? 'transação ficará' : 'transações ficarão'}{' '}
              sem categoria.
            </p>
          </div>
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
            disabled={!onDelete}
          >
            Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
