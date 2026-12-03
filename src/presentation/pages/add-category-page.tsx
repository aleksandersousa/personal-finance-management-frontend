'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import type { CategoryFormData } from '@/infra/validation';
import { addCategoryAction } from '../actions';
import { Card } from '../components/ui/card';
import { CategoryForm } from '../components/client/category-form';
import { isRedirectError } from '../helpers/is-redirect-error';

export const AddCategoryPage: React.FC = () => {
  const router = useRouter();
  const [generalError, setGeneralError] = useState<string>();
  const [isSubmitting, startSubmit] = useTransition();

  const handleSubmit = (data: CategoryFormData) => {
    setGeneralError(undefined);
    startSubmit(async () => {
      try {
        await addCategoryAction(data);
      } catch (error) {
        if (isRedirectError(error)) throw error;
        console.error('Error adding category:', error);
        setGeneralError('Não foi possível salvar. Tente novamente.');
      }
    });
  };

  return (
    <div className='mx-auto max-w-xl space-y-5'>
      <Link
        href='/categories'
        className='inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
      >
        <ArrowLeftIcon className='size-4' weight='bold' />
        Categorias
      </Link>
      <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
        Nova categoria
      </h1>
      <Card className='overflow-hidden pt-5'>
        <CategoryForm
          mode='create'
          isSubmitting={isSubmitting}
          generalError={generalError}
          onSubmit={handleSubmit}
          onCancel={() => router.push('/categories')}
        />
      </Card>
    </div>
  );
};
