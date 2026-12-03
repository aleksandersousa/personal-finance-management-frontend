'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeftIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import type { CategoryModel } from '@/domain/models';
import type { CategoryFormData } from '@/infra/validation';
import { loadCategoriesAction, updateCategoryAction } from '../actions';
import { Card } from '../components/ui/card';
import { EmptyState } from '../components/ui/empty-state';
import { PageLoading } from '../components/ui/loading';
import { buttonVariants } from '../components/ui/button';
import { CategoryForm } from '../components/client/category-form';
import { isRedirectError } from '../helpers/is-redirect-error';

export interface EditCategoryPageProps {
  categoryId: string;
}

export const EditCategoryPage: React.FC<EditCategoryPageProps> = ({
  categoryId,
}) => {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryModel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [generalError, setGeneralError] = useState<string>();
  const [isSubmitting, startSubmit] = useTransition();

  useEffect(() => {
    let active = true;
    loadCategoriesAction({ includeStats: false, limit: 100 })
      .then(result => {
        if (active) {
          setCategory(result.data.find(c => c.id === categoryId) ?? null);
        }
      })
      .catch(error => {
        if (isRedirectError(error)) throw error;
        console.error('Error loading category:', error);
      })
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [categoryId]);

  const handleSubmit = (data: CategoryFormData) => {
    setGeneralError(undefined);
    startSubmit(async () => {
      try {
        await updateCategoryAction(categoryId, data);
      } catch (error) {
        if (isRedirectError(error)) throw error;
        console.error('Error updating category:', error);
        setGeneralError('Não foi possível salvar. Tente novamente.');
      }
    });
  };

  if (isLoading) {
    return <PageLoading text='Carregando categoria...' />;
  }

  return (
    <div className='mx-auto max-w-xl space-y-5'>
      <Link
        href='/categories'
        className='inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
      >
        <ArrowLeftIcon className='size-4' weight='bold' />
        Categorias
      </Link>

      {!category ? (
        <Card>
          <EmptyState
            icon={<MagnifyingGlassIcon weight='bold' />}
            title='Categoria não encontrada'
            description='Ela pode ter sido excluída.'
            action={
              <Link
                href='/categories'
                className={buttonVariants({ variant: 'outline' })}
              >
                Voltar para categorias
              </Link>
            }
          />
        </Card>
      ) : (
        <>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
            Editar categoria
          </h1>
          <Card className='overflow-hidden pt-5'>
            <CategoryForm
              mode='edit'
              initialValues={{
                name: category.name,
                description: category.description ?? '',
                type: category.type,
                color: category.color,
              }}
              isSubmitting={isSubmitting}
              generalError={generalError}
              onSubmit={handleSubmit}
              onCancel={() => router.push('/categories')}
            />
          </Card>
        </>
      )}
    </div>
  );
};
