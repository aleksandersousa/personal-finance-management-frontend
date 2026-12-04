'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import type { AccountModel, CategoryModel } from '@/domain/models';
import { formatCurrency } from '@/lib/utils';
import {
  addEntryAction,
  loadAccountsAction,
  loadCategoriesAction,
} from '../actions';
import { Card } from '../components/ui/card';
import {
  EntryForm,
  type EntryFormSubmitData,
} from '../components/client/entry-form';
import { isRedirectError } from '../helpers/is-redirect-error';

export const AddEntryPage: React.FC = () => {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [accounts, setAccounts] = useState<AccountModel[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [generalError, setGeneralError] = useState<string>();
  const [formKey, setFormKey] = useState(0);
  const [isSubmitting, startSubmit] = useTransition();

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

  const handleSubmit = (
    data: EntryFormSubmitData,
    { addAnother }: { addAnother: boolean }
  ) => {
    setGeneralError(undefined);
    const { entryType, ...payload } = data;

    startSubmit(async () => {
      try {
        const result = await addEntryAction(payload);
        if (!result.ok) {
          setGeneralError('Não foi possível salvar. Tente novamente.');
          return;
        }

        toast.success(
          `${entryType === 'EXPENSE' ? 'Despesa' : 'Receita'} adicionada`,
          {
            description: `${payload.description} · ${formatCurrency(
              Math.round(payload.amount * 100)
            )}`,
          }
        );

        if (addAnother) {
          setFormKey(key => key + 1);
        } else {
          router.push('/entries');
        }
      } catch (error) {
        if (isRedirectError(error)) throw error;
        console.error('Error adding entry:', error);
        setGeneralError('Não foi possível salvar. Tente novamente.');
      }
    });
  };

  return (
    <div className='mx-auto max-w-xl space-y-5'>
      <Link
        href='/entries'
        className='inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
      >
        <ArrowLeftIcon className='size-4' weight='bold' />
        Transações
      </Link>
      <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
        Nova transação
      </h1>
      <Card className='overflow-hidden pt-5'>
        <EntryForm
          key={formKey}
          mode='create'
          autoFocus
          categories={categories}
          accounts={accounts}
          isLoadingCategories={isLoadingCategories}
          isLoadingAccounts={isLoadingAccounts}
          isSubmitting={isSubmitting}
          generalError={generalError}
          onSubmit={handleSubmit}
          onCancel={() => router.push('/entries')}
        />
      </Card>
    </div>
  );
};
