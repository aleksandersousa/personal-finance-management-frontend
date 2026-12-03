import React from 'react';
import Link from 'next/link';
import { PlusIcon, TagIcon } from '@phosphor-icons/react/dist/ssr';
import { loadCategoriesAction } from '@/presentation/actions';
import {
  Card,
  CategoriesFilters,
  EmptyState,
  PageHeader,
  buttonVariants,
} from '@/presentation/components';
import { CategoriesInfiniteList, SnackbarHandler } from '../components/client';
import { ErrorState } from '@/presentation/components/error-reload-button';
import { isRedirectError } from '../helpers';
import { cn } from '@/lib/utils';

type Props = {
  searchParams: Record<string, string>;
};

export const CategoriesListPage: React.FC<Props> = async ({ searchParams }) => {
  try {
    const page = Number(searchParams.page) || 1;
    const limit = Number(searchParams.limit) || 20;

    const result = await loadCategoriesAction({
      type: searchParams.type as 'INCOME' | 'EXPENSE' | 'all' | undefined,
      includeStats: true,
      page,
      limit,
      search: searchParams.search,
    });

    const hasFilters = Boolean(
      (searchParams.type && searchParams.type !== 'all') ||
        (searchParams.search && searchParams.search.trim() !== '')
    );

    const total = result.pagination?.total ?? result.data.length;

    return (
      <div className='flex flex-col gap-6'>
        <SnackbarHandler />

        <PageHeader
          className='mb-0'
          title='Categorias'
          description={`${total} ${total === 1 ? 'categoria' : 'categorias'}`}
          actions={
            <Link
              href='/categories/add'
              className={cn(buttonVariants(), 'h-11')}
            >
              <PlusIcon weight='bold' />
              Nova categoria
            </Link>
          }
        />

        <CategoriesFilters />

        <Card className='animate-fade-up'>
          {result.data.length === 0 ? (
            <EmptyState
              icon={<TagIcon weight='duotone' />}
              title={
                hasFilters
                  ? 'Nenhuma categoria encontrada'
                  : 'Nenhuma categoria ainda'
              }
              description={
                hasFilters
                  ? 'Ajuste a busca ou o tipo para ver mais.'
                  : 'Crie categorias para organizar e comparar seus gastos.'
              }
              action={
                !hasFilters && (
                  <Link href='/categories/add' className={buttonVariants()}>
                    <PlusIcon weight='bold' />
                    Criar categoria
                  </Link>
                )
              }
            />
          ) : (
            <div className='p-2 sm:p-3'>
              <CategoriesInfiniteList
                initialResult={result}
                filters={{
                  type: searchParams.type as
                    | 'INCOME'
                    | 'EXPENSE'
                    | 'all'
                    | undefined,
                  includeStats: true,
                  search: searchParams.search,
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

    console.error('Error loading categories:', error);
    return <ErrorState title='Não foi possível carregar suas categorias' />;
  }
};
