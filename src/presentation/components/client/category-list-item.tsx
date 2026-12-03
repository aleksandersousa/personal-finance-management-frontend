'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  DotsThreeVerticalIcon,
  LockSimpleIcon,
  PencilSimpleIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import type { CategoryWithStatsModel } from '@/domain/models';
import { deleteCategoryAction } from '@/presentation/actions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Badge } from '../ui/badge';
import { Money } from '../ui/money';
import { DeleteCategoryModal } from './delete-category-modal';

interface CategoryListItemProps {
  category: CategoryWithStatsModel;
  showActions?: boolean;
}

export const CategoryListItem: React.FC<CategoryListItemProps> = ({
  category,
  showActions = true,
}) => {
  const router = useRouter();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const editHref = `/categories/${category.id}/edit`;
  const canEdit = showActions && !category.isDefault;
  const count = category.entriesCount ?? 0;

  const handleDelete = async () => {
    await deleteCategoryAction(category.id);
    setIsDeleteModalOpen(false);
  };

  const content = (
    <>
      <span
        aria-hidden='true'
        className='size-9 shrink-0 rounded-xl shadow-sm'
        style={{ backgroundColor: category.color }}
      />
      <span className='min-w-0 flex-1'>
        <span className='flex items-center gap-2'>
          <span className='truncate text-sm font-medium text-foreground'>
            {category.name}
          </span>
          {category.isDefault && (
            <Badge variant='neutral' className='shrink-0'>
              <LockSimpleIcon weight='bold' />
              Padrão
            </Badge>
          )}
        </span>
        <span className='mt-0.5 block truncate text-xs text-muted-foreground'>
          {category.type === 'INCOME' ? 'Receita' : 'Despesa'}
          {' · '}
          {count === 0
            ? 'Nenhuma transação'
            : `${count} ${count === 1 ? 'transação' : 'transações'}`}
          {category.description ? ` · ${category.description}` : ''}
        </span>
      </span>
      {count > 0 && (
        <Money
          cents={category.totalAmount}
          className={
            category.type === 'INCOME'
              ? 'text-sm font-semibold text-success'
              : 'text-sm font-semibold text-foreground'
          }
        />
      )}
    </>
  );

  return (
    <li className='flex items-center gap-1 rounded-2xl transition-colors hover:bg-surface-muted/70'>
      {canEdit ? (
        <button
          type='button'
          onClick={() => router.push(editHref)}
          className='flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5 text-left sm:px-3'
        >
          {content}
        </button>
      ) : (
        <div className='flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5 sm:px-3'>
          {content}
        </div>
      )}

      {canEdit ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            className='mr-1 flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground data-[state=open]:bg-surface data-[state=open]:text-foreground'
            aria-label={`Ações para ${category.name}`}
          >
            <DotsThreeVerticalIcon className='size-5' weight='bold' />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuItem onSelect={() => router.push(editHref)}>
              <PencilSimpleIcon />
              Editar
            </DropdownMenuItem>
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
      ) : (
        <span className='mr-1 size-9 shrink-0' aria-hidden='true' />
      )}

      {canEdit && (
        <DeleteCategoryModal
          category={category}
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onDelete={handleDelete}
        />
      )}
    </li>
  );
};
