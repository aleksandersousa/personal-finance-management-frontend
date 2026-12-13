'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeftIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import type { EntryModel } from '@/domain/models/entry';
import type { AccountModel, CategoryModel } from '@/domain/models';
import { formatCurrencyInput } from '@/lib/utils';
import {
  loadAccountsAction,
  loadCategoriesAction,
  loadEntryByIdFromCache,
  updateEntryAction,
} from '../actions';
import { Card } from '../components/ui/card';
import { EmptyState } from '../components/ui/empty-state';
import { PageLoading } from '../components/ui/loading';
import { buttonVariants } from '../components/ui/button';
import {
  EntryForm,
  type EntryFormSubmitData,
} from '../components/client/entry-form';
import { isRedirectError } from '../helpers/is-redirect-error';
import { atLocalNoon, toCalendarDate } from '../helpers/month';

export interface EditEntryPageProps {
  entryId: string;
  listMonthFilter?: string;
}

const toFormDate = (value: Date | string) => atLocalNoon(toCalendarDate(value));

export const EditEntryPage: React.FC<EditEntryPageProps> = ({
  entryId,
  listMonthFilter,
}) => {
  const router = useRouter();
  const [entry, setEntry] = useState<EntryModel | null>(null);
  const [isLoadingEntry, setIsLoadingEntry] = useState(true);
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [accounts, setAccounts] = useState<AccountModel[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [generalError, setGeneralError] = useState<string>();
  const [isSubmitting, startSubmit] = useTransition();

  const backHref = listMonthFilter
    ? `/entries?month=${encodeURIComponent(listMonthFilter)}`
    : '/entries';

  useEffect(() => {
    let active = true;
    loadEntryByIdFromCache(entryId, listMonthFilter)
      .then(result => active && setEntry(result))
      .finally(() => active && setIsLoadingEntry(false));
    return () => {
      active = false;
    };
  }, [entryId, listMonthFilter]);

  useEffect(() => {
    let active = true;
    loadCategoriesAction({ includeStats: false, limit: 100 })
      .then(result => active && setCategories(result.data ?? []))
      .catch(error => {
        if (isRedirectError(error)) throw error;
        console.error('Error loading categories:', error);
      })
      .finally(() => active && setIsLoadingCategories(false));
    loadAccountsAction()
      .then(result => active && setAccounts(result))
      .catch(error => {
        if (isRedirectError(error)) throw error;
        console.error('Error loading accounts:', error);
      })
      .finally(() => active && setIsLoadingAccounts(false));
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = (data: EntryFormSubmitData) => {
    if (!entry) return;
    setGeneralError(undefined);
    const {
      description,
      amount,
      categoryId,
      issueDate,
      dueDate,
      isPaid,
      isRecurring,
      accountId,
      installmentCount,
    } = data;

    startSubmit(async () => {
      try {
        await updateEntryAction(
          entryId,
          {
            description,
            amount,
            categoryId,
            issueDate,
            dueDate,
            accountId: accountId ?? null,
            installmentCount,
          },
          listMonthFilter,
          isPaid,
          isRecurring,
          entry.recurrenceId
        );
      } catch (error) {
        if (isRedirectError(error)) throw error;
        console.error('Error updating entry:', error);
        setGeneralError('Não foi possível salvar. Tente novamente.');
      }
    });
  };

  if (isLoadingEntry) {
    return <PageLoading text='Carregando transação...' />;
  }

  return (
    <div className='mx-auto max-w-xl space-y-5'>
      <Link
        href={backHref}
        className='inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
      >
        <ArrowLeftIcon className='size-4' weight='bold' />
        Transações
      </Link>

      {!entry ? (
        <Card>
          <EmptyState
            icon={<MagnifyingGlassIcon weight='bold' />}
            title='Transação não encontrada'
            description='Ela pode ter sido excluída ou pertencer a outro mês.'
            action={
              <Link
                href={backHref}
                className={buttonVariants({ variant: 'outline' })}
              >
                Voltar para transações
              </Link>
            }
          />
        </Card>
      ) : (
        <>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
            Editar transação
          </h1>
          <Card className='overflow-hidden pt-5'>
            <EntryForm
              mode='edit'
              categories={categories}
              accounts={accounts}
              isLoadingCategories={isLoadingCategories}
              isLoadingAccounts={isLoadingAccounts}
              isSubmitting={isSubmitting}
              generalError={generalError}
              initialValues={{
                entryType:
                  entry.entryType ??
                  categories.find(c => c.id === entry.categoryId)?.type ??
                  'EXPENSE',
                amount: formatCurrencyInput(String(entry.amount)),
                description: entry.description,
                categoryId: entry.categoryId ?? '',
                dueDate: toFormDate(entry.dueDate),
                issueDate: toFormDate(entry.issueDate),
                isPaid: entry.isPaid,
                isRecurring: Boolean(entry.recurrenceId),
                accountId: entry.accountId ?? '',
                installmentCount: entry.installmentCount ?? 1,
              }}
              onSubmit={handleSubmit}
              onCancel={() => router.push(backHref)}
            />
          </Card>
        </>
      )}
    </div>
  );
};
