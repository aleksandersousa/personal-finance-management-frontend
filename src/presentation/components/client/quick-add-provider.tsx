'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { AccountModel, CategoryModel } from '@/domain/models';
import {
  addEntryAction,
  loadAccountsAction,
  loadCategoriesAction,
} from '@/presentation/actions';
import { isRedirectError } from '@/presentation/helpers/is-redirect-error';
import { formatCurrency } from '@/lib/utils';
import {
  Dialog,
  DialogDescription,
  DialogTitle,
  SheetContent,
} from '../ui/dialog';
import {
  EntryForm,
  type EntryFormSubmitData,
  type EntryKind,
} from './entry-form';

interface QuickAddContextValue {
  openQuickAdd: (options?: { entryType?: EntryKind }) => void;
}

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

export const useQuickAdd = () => {
  const context = useContext(QuickAddContext);
  if (!context) {
    throw new Error('useQuickAdd must be used within QuickAddProvider');
  }
  return context;
};

const isTypingTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
    Boolean(target.closest('[role="dialog"]'))
  );
};

export const QuickAddProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [initialType, setInitialType] = useState<EntryKind>('EXPENSE');
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [accounts, setAccounts] = useState<AccountModel[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false);
  const [generalError, setGeneralError] = useState<string>();
  const [isSubmitting, startSubmit] = useTransition();

  const loadFormData = useCallback(async () => {
    setIsLoadingCategories(true);
    setIsLoadingAccounts(true);
    try {
      const [categoryResult, accountResult] = await Promise.all([
        loadCategoriesAction({
          includeStats: false,
          limit: 100,
        }),
        loadAccountsAction(),
      ]);
      setCategories(categoryResult.data ?? []);
      setAccounts(accountResult);
    } catch (error) {
      if (isRedirectError(error)) throw error;
      console.error('Error loading quick add data:', error);
    } finally {
      setIsLoadingCategories(false);
      setIsLoadingAccounts(false);
    }
  }, []);

  const openQuickAdd = useCallback(
    (options?: { entryType?: EntryKind }) => {
      setInitialType(options?.entryType ?? 'EXPENSE');
      setGeneralError(undefined);
      setFormKey(key => key + 1);
      setOpen(true);
      loadFormData();
    },
    [loadFormData]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== 'n' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.repeat ||
        isTypingTarget(event.target)
      ) {
        return;
      }
      event.preventDefault();
      openQuickAdd();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openQuickAdd]);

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

        const label = entryType === 'EXPENSE' ? 'Despesa' : 'Receita';
        toast.success(`${label} adicionada`, {
          description: `${payload.description} · ${formatCurrency(
            Math.round(payload.amount * 100)
          )}`,
        });

        router.refresh();

        if (addAnother) {
          setInitialType(entryType);
          setFormKey(key => key + 1);
        } else {
          setOpen(false);
        }
      } catch (error) {
        if (isRedirectError(error)) throw error;
        console.error('Error adding entry:', error);
        setGeneralError('Não foi possível salvar. Tente novamente.');
      }
    });
  };

  const value = useMemo(() => ({ openQuickAdd }), [openQuickAdd]);

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={next => !isSubmitting && setOpen(next)}>
        <SheetContent
          onOpenAutoFocus={event => event.preventDefault()}
          aria-describedby='quick-add-description'
        >
          <div className='shrink-0 px-5 pb-4 pt-4 sm:px-6 sm:pt-6'>
            <DialogTitle className='text-lg font-semibold'>
              Nova transação
            </DialogTitle>
            <DialogDescription id='quick-add-description' className='mt-0.5'>
              Registre em segundos. Atalho:{' '}
              <kbd className='rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[0.6875rem]'>
                N
              </kbd>
            </DialogDescription>
          </div>
          <EntryForm
            key={formKey}
            mode='create'
            autoFocus
            categories={categories}
            accounts={accounts}
            isLoadingCategories={isLoadingCategories}
            isLoadingAccounts={isLoadingAccounts}
            initialValues={{ entryType: initialType }}
            isSubmitting={isSubmitting}
            generalError={generalError}
            onSubmit={handleSubmit}
            onCancel={() => setOpen(false)}
          />
        </SheetContent>
      </Dialog>
    </QuickAddContext.Provider>
  );
};

export const QuickAddButton: React.FC<
  React.ComponentProps<'button'> & { entryType?: EntryKind }
> = ({ entryType, onClick, ...props }) => {
  const { openQuickAdd } = useQuickAdd();
  return (
    <button
      type='button'
      onClick={event => {
        onClick?.(event);
        openQuickAdd({ entryType });
      }}
      {...props}
    />
  );
};
