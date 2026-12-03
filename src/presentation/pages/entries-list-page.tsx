import React from 'react';
import { PlusIcon, ReceiptIcon } from '@phosphor-icons/react/dist/ssr';
import { loadEntriesByMonthAction } from '@/presentation/actions';
import { getAllCategories } from '@/presentation/actions/dashboard/cached-loaders';
import {
  EntriesInfiniteList,
  QuickAddButton,
  SnackbarHandler,
} from '@/presentation/components/client';
import {
  Card,
  EmptyState,
  EntriesFilters,
  MonthSwitcher,
  PageHeader,
  buttonVariants,
} from '@/presentation/components';
import { ErrorState } from '@/presentation/components/error-reload-button';
import { EntriesCache } from '@/presentation/components/entries-cache';
import {
  getCurrentMonth,
  isRedirectError,
  isValidMonth,
} from '@/presentation/helpers';
import { cn } from '@/lib/utils';

type Props = {
  searchParams: Record<string, string>;
};

export const EntriesListPage: React.FC<Props> = async ({ searchParams }) => {
  const month = isValidMonth(searchParams.month)
    ? searchParams.month
    : getCurrentMonth();

  try {
    const [result, categories] = await Promise.all([
      loadEntriesByMonthAction({ ...searchParams, month }),
      getAllCategories().catch(error => {
        if (isRedirectError(error)) throw error;
        return null;
      }),
    ]);

    const entries = result.data;
    const categoryList = categories?.data ?? [];
    const colorsById = Object.fromEntries(
      categoryList.map(c => [c.id, c.color])
    );

    const hasFilters = Boolean(
      (searchParams.category && searchParams.category !== 'all') ||
        (searchParams.entryType && searchParams.entryType !== 'all') ||
        (searchParams.search && searchParams.search.trim() !== '')
    );

    const total = result.pagination.total;

    return (
      <div className='flex flex-col gap-6'>
        <SnackbarHandler />
        <EntriesCache entries={entries} />

        <PageHeader
          className='mb-0'
          title='Transações'
          description={`${total} ${total === 1 ? 'transação' : 'transações'} no mês`}
          actions={
            <>
              <MonthSwitcher
                month={month}
                basePath='/entries'
                params={searchParams}
              />
              <QuickAddButton
                className={cn(buttonVariants(), 'hidden h-11 lg:inline-flex')}
              >
                <PlusIcon weight='bold' />
                Nova
              </QuickAddButton>
            </>
          }
        />

        <EntriesFilters categories={categoryList} />

        <Card className='animate-fade-up'>
          {entries.length === 0 ? (
            <EmptyState
              icon={<ReceiptIcon weight='duotone' />}
              title={
                hasFilters
                  ? 'Nada encontrado com esses filtros'
                  : 'Nenhuma transação neste mês'
              }
              description={
                hasFilters
                  ? 'Ajuste a busca ou limpe os filtros para ver tudo.'
                  : 'Registre despesas e receitas para acompanhar seu mês.'
              }
              action={
                !hasFilters && (
                  <QuickAddButton className={buttonVariants()}>
                    <PlusIcon weight='bold' />
                    Nova transação
                  </QuickAddButton>
                )
              }
            />
          ) : (
            <div className='p-2 sm:p-3'>
              <EntriesInfiniteList
                initialResult={result}
                colorsById={colorsById}
                filters={{
                  month,
                  category: searchParams.category,
                  entryType: searchParams.entryType as
                    | 'INCOME'
                    | 'EXPENSE'
                    | undefined,
                  search: searchParams.search,
                  sort: searchParams.sort as
                    | 'dueDate'
                    | 'amount'
                    | 'description'
                    | undefined,
                  order: searchParams.order as 'asc' | 'desc' | undefined,
                }}
              />
            </div>
          )}
        </Card>
      </div>
    );
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    console.error('Error loading entries:', error);
    return <ErrorState title='Não foi possível carregar suas transações' />;
  }
};
