'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ArrowsClockwiseIcon,
  CalendarBlankIcon,
  CaretDownIcon,
  CheckCircleIcon,
  PlusIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react/dist/ssr';
import type { AccountModel, CategoryModel } from '@/domain/models';
import type { EntryFormData } from '@/infra/validation';
import { calculateCreditCardCycle } from '@/domain/credit-card-cycle';
import { formatInstallmentPreview } from '@/domain/installment-amounts';
import { makeEntryFormValidator } from '@/main/factories/validation';
import { cn, formatCurrencyInput, parseCurrencyInput } from '@/lib/utils';
import { atLocalNoon } from '@/presentation/helpers/month';
import { Button } from '../ui/button';
import { Input, FieldLabel, FieldMessage } from '../ui/input';
import { DatePicker } from '../ui/date-picker';
import { SegmentedControl } from '../ui/segmented-control';
import { SwitchField } from '../ui/switch';
import { Skeleton } from '../ui/loading';
import { SimpleSelect } from '../ui/select';

export type EntryKind = 'EXPENSE' | 'INCOME';

const NONE_ACCOUNT = 'none';

export interface EntryFormValues {
  entryType: EntryKind;
  amount: string;
  description: string;
  categoryId: string;
  dueDate: Date;
  issueDate?: Date;
  isPaid: boolean;
  isRecurring: boolean;
  accountId?: string;
  installmentCount?: number;
}

export type EntryFormSubmitData = EntryFormData & {
  isPaid: boolean;
  isRecurring: boolean;
  entryType: EntryKind;
  accountId?: string | null;
};

export interface EntryFormProps {
  mode: 'create' | 'edit';
  categories: CategoryModel[];
  accounts?: AccountModel[];
  isLoadingCategories?: boolean;
  isLoadingAccounts?: boolean;
  initialValues?: Partial<EntryFormValues>;
  isSubmitting?: boolean;
  generalError?: string;
  autoFocus?: boolean;
  onSubmit: (
    data: EntryFormSubmitData,
    options: { addAnother: boolean }
  ) => void;
  onCancel?: () => void;
  className?: string;
}

const today = () => atLocalNoon(new Date());

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return atLocalNoon(next);
};

const sameDay = (a?: Date, b?: Date) =>
  Boolean(a && b && a.toDateString() === b.toDateString());

const chipClasses = (active: boolean) =>
  cn(
    'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-200 disabled:cursor-not-allowed disabled:opacity-50',
    active
      ? 'border-primary/40 bg-primary-soft text-primary shadow-[0_0_0_3px_var(--color-primary-soft)]'
      : 'border-border bg-surface/60 text-foreground hover:bg-surface-muted'
  );

export const EntryForm: React.FC<EntryFormProps> = ({
  mode,
  categories,
  accounts = [],
  isLoadingCategories = false,
  isLoadingAccounts = false,
  initialValues,
  isSubmitting = false,
  generalError,
  autoFocus = false,
  onSubmit,
  onCancel,
  className,
}) => {
  const validator = useMemo(() => makeEntryFormValidator(), []);
  const amountRef = useRef<HTMLInputElement>(null);
  const addAnotherRef = useRef(false);

  const [values, setValues] = useState<EntryFormValues>(() => ({
    entryType: initialValues?.entryType ?? 'EXPENSE',
    amount: initialValues?.amount ?? '',
    description: initialValues?.description ?? '',
    categoryId: initialValues?.categoryId ?? '',
    dueDate: initialValues?.dueDate ?? today(),
    issueDate: initialValues?.issueDate,
    isPaid: initialValues?.isPaid ?? false,
    isRecurring: initialValues?.isRecurring ?? false,
    accountId: initialValues?.accountId ?? '',
    installmentCount: initialValues?.installmentCount ?? 1,
  }));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [installmentDraft, setInstallmentDraft] = useState(() =>
    String(initialValues?.installmentCount ?? 1)
  );
  const [showMore, setShowMore] = useState(
    mode === 'edit' &&
      Boolean(initialValues?.issueDate) &&
      !initialValues?.accountId
  );

  useEffect(() => {
    if (autoFocus) {
      const id = window.setTimeout(() => amountRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [autoFocus]);

  const isExpense = values.entryType === 'EXPENSE';
  const typedCategories = useMemo(
    () => categories.filter(c => c.type === values.entryType),
    [categories, values.entryType]
  );
  const selectedAccount = accounts.find(
    account => account.id === values.accountId
  );
  const isCard = Boolean(isExpense && selectedAccount);

  useEffect(() => {
    if (!values.categoryId) return;
    const selected = categories.find(c => c.id === values.categoryId);
    if (selected && selected.type !== values.entryType) {
      setValues(prev => ({ ...prev, entryType: selected.type, accountId: '' }));
    }
  }, [categories, values.categoryId, values.entryType]);

  const update = <K extends keyof EntryFormValues>(
    field: K,
    value: EntryFormValues[K]
  ) => {
    setValues(prev => ({ ...prev, [field]: value }));
    if (errors[field as string]?.length) {
      setErrors(prev => ({ ...prev, [field]: [] }));
    }
  };

  const changeType = (type: EntryKind) => {
    if (type !== 'EXPENSE') {
      setInstallmentDraft('1');
    }
    setValues(prev => {
      const current = categories.find(c => c.id === prev.categoryId);
      return {
        ...prev,
        entryType: type,
        categoryId: current && current.type === type ? prev.categoryId : '',
        isPaid: type === 'EXPENSE' ? prev.isPaid : false,
        accountId: type === 'EXPENSE' ? prev.accountId : '',
        installmentCount: type === 'EXPENSE' ? prev.installmentCount : 1,
      };
    });
  };

  const selectAccount = (accountId: string) => {
    const nextId = accountId === NONE_ACCOUNT ? '' : accountId;
    if (!nextId) {
      setInstallmentDraft('1');
    }
    setValues(prev => ({
      ...prev,
      accountId: nextId,
      isPaid: nextId ? false : prev.isPaid,
      isRecurring: nextId ? false : prev.isRecurring,
      installmentCount: nextId ? prev.installmentCount : 1,
      issueDate: nextId
        ? (prev.issueDate ?? prev.dueDate ?? today())
        : prev.issueDate,
    }));
  };

  const purchaseDate = values.issueDate ?? today();
  const computedDueDate = isCard
    ? calculateCreditCardCycle(
        purchaseDate,
        selectedAccount!.closingDay,
        selectedAccount!.dueDay
      ).dueDate
    : values.dueDate;

  const effectiveIssueDate = useMemo(() => {
    if (values.issueDate) return values.issueDate;
    const now = today();
    return values.dueDate.getTime() < now.getTime() ? values.dueDate : now;
  }, [values.issueDate, values.dueDate]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const addAnother = addAnotherRef.current;
    addAnotherRef.current = false;

    const issueDate = isCard ? purchaseDate : effectiveIssueDate;
    const dueDate = isCard ? atLocalNoon(computedDueDate) : values.dueDate;

    const result = validator.validate({
      description: values.description.trim(),
      amount: parseCurrencyInput(values.amount),
      categoryId: values.categoryId,
      issueDate,
      dueDate,
      accountId: isCard ? values.accountId : undefined,
      installmentCount: isCard ? values.installmentCount : undefined,
    });

    if (!result.success) {
      setErrors(result.errors || {});
      if (result.errors?.amount?.length) amountRef.current?.focus();
      return;
    }

    onSubmit(
      {
        ...result.data!,
        isPaid: isExpense && !isCard && values.isPaid,
        isRecurring: !isCard && values.isRecurring,
        entryType: values.entryType,
        accountId: isCard ? values.accountId : undefined,
      },
      { addAnother }
    );
  };

  const mainDate = isCard ? purchaseDate : values.dueDate;
  const isToday = sameDay(mainDate, today());
  const isTomorrow = sameDay(mainDate, addDays(today(), 1));
  const isYesterday = sameDay(mainDate, addDays(today(), -1));
  const isCustomDate = isCard
    ? !isToday && !isYesterday
    : !isToday && !isTomorrow;
  const typeLabel = isExpense ? 'despesa' : 'receita';
  const installmentCount =
    installmentDraft === '' ? 1 : Number(installmentDraft);
  const lockInstallmentFields =
    mode === 'edit' &&
    values.isPaid &&
    (initialValues?.installmentCount ?? 1) > 1;
  const installmentPreview =
    isCard && installmentCount > 1 && parseCurrencyInput(values.amount) > 0
      ? formatInstallmentPreview(
          Math.round(parseCurrencyInput(values.amount) * 100),
          installmentCount
        )
      : null;
  const setMainDate = (date: Date) => {
    if (isCard) update('issueDate', date);
    else update('dueDate', date);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn('flex min-h-0 flex-1 flex-col', className)}
    >
      <div className='flex-1 space-y-6 overflow-y-auto px-5 pb-6 pt-1 sm:px-6'>
        {generalError && (
          <div
            role='alert'
            className='flex items-start gap-2.5 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger'
          >
            <WarningCircleIcon
              className='mt-0.5 size-4 shrink-0'
              weight='bold'
            />
            {generalError}
          </div>
        )}

        <SegmentedControl<EntryKind>
          ariaLabel='Tipo de transação'
          value={values.entryType}
          onValueChange={changeType}
          disabled={isSubmitting}
          className='flex w-full'
          options={[
            {
              value: 'EXPENSE',
              label: 'Despesa',
              icon: <ArrowDownIcon weight='bold' />,
            },
            {
              value: 'INCOME',
              label: 'Receita',
              icon: <ArrowUpIcon weight='bold' />,
            },
          ]}
        />

        <div className='space-y-1.5'>
          <FieldLabel htmlFor='entry-amount' required>
            Valor
          </FieldLabel>
          <div
            className={cn(
              'flex items-baseline gap-2 rounded-2xl border bg-surface/70 px-4 py-3 transition-[border-color,box-shadow] focus-within:ring-4',
              errors.amount?.length
                ? 'border-danger focus-within:ring-danger/15'
                : 'border-input focus-within:border-ring focus-within:ring-ring/15'
            )}
          >
            <span className='money text-lg text-subtle-foreground'>R$</span>
            <input
              ref={amountRef}
              id='entry-amount'
              inputMode='numeric'
              autoComplete='off'
              placeholder='0,00'
              value={values.amount}
              disabled={isSubmitting || lockInstallmentFields}
              aria-invalid={errors.amount?.length ? true : undefined}
              aria-describedby={
                errors.amount?.length ? 'entry-amount-error' : undefined
              }
              onChange={e =>
                update('amount', formatCurrencyInput(e.target.value))
              }
              className={cn(
                'money w-full min-w-0 bg-transparent text-3xl font-semibold outline-none placeholder:text-foreground/25',
                isExpense ? 'text-foreground' : 'text-success'
              )}
            />
          </div>
          <FieldMessage id='entry-amount' error={errors.amount?.[0]} />
        </div>

        <Input
          label='Descrição'
          required
          value={values.description}
          onChange={e => update('description', e.target.value)}
          placeholder={
            isExpense
              ? 'Ex.: Aluguel, mercado, internet'
              : 'Ex.: Salário, freelance'
          }
          error={errors.description?.[0]}
          disabled={isSubmitting}
          maxLength={255}
        />

        <fieldset className='space-y-2'>
          <legend className='mb-2 flex w-full items-center justify-between text-sm font-medium text-foreground'>
            <span>
              Categoria
              <span className='ml-0.5 text-danger' aria-hidden='true'>
                *
              </span>
            </span>
            <Link
              href='/categories/add'
              className='text-xs font-medium text-primary hover:underline'
            >
              Nova categoria
            </Link>
          </legend>

          {isLoadingCategories && categories.length === 0 ? (
            <div className='flex flex-wrap gap-2'>
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className='h-9 w-24 rounded-full' />
              ))}
            </div>
          ) : typedCategories.length === 0 ? (
            <Link
              href='/categories/add'
              className='flex items-center gap-2 rounded-xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-surface-muted'
            >
              <PlusIcon className='size-4' weight='bold' />
              Crie uma categoria de {typeLabel} para continuar
            </Link>
          ) : (
            <div
              role='radiogroup'
              aria-label='Categoria'
              className='flex max-h-40 flex-wrap gap-2 overflow-y-auto p-1 -m-1'
            >
              {typedCategories.map(category => {
                const active = values.categoryId === category.id;
                return (
                  <button
                    key={category.id}
                    type='button'
                    role='radio'
                    aria-checked={active}
                    disabled={isSubmitting}
                    onClick={() => update('categoryId', category.id)}
                    className={chipClasses(active)}
                  >
                    <span
                      aria-hidden='true'
                      className='size-2.5 rounded-full'
                      style={{ backgroundColor: category.color }}
                    />
                    {category.name}
                  </button>
                );
              })}
            </div>
          )}
          <FieldMessage error={errors.categoryId?.[0]} />
        </fieldset>

        {isExpense && (
          <div>
            {isLoadingAccounts && accounts.length === 0 ? (
              <Skeleton className='h-11 w-full' />
            ) : (
              <SimpleSelect
                label='Cartão de crédito'
                value={values.accountId || NONE_ACCOUNT}
                onValueChange={selectAccount}
                disabled={isSubmitting}
                placeholder='Nenhum'
                helperText={
                  accounts.length === 0
                    ? undefined
                    : isCard
                      ? `Fecha dia ${selectedAccount!.closingDay} · vence dia ${selectedAccount!.dueDay}`
                      : 'Opcional. Compras no dia do fechamento entram na próxima fatura.'
                }
                options={[
                  { value: NONE_ACCOUNT, label: 'Nenhum' },
                  ...accounts.map(account => ({
                    value: account.id,
                    label: account.name,
                  })),
                ]}
              />
            )}
            {accounts.length === 0 && !isLoadingAccounts && (
              <p className='mt-1.5 text-sm text-muted-foreground'>
                <Link
                  href='/settings'
                  className='font-medium text-primary hover:underline'
                >
                  Cadastre um cartão
                </Link>{' '}
                para lançar compras na fatura.
              </p>
            )}
            {isCard && (
              <div className='mt-4 space-y-1.5'>
                <Input
                  id='entry-installments'
                  label='Parcelas'
                  type='number'
                  min={1}
                  max={36}
                  inputMode='numeric'
                  value={installmentDraft}
                  disabled={isSubmitting || lockInstallmentFields}
                  error={errors.installmentCount?.[0]}
                  helperText={
                    lockInstallmentFields
                      ? 'Não é possível alterar o parcelamento depois que uma fatura foi paga'
                      : (installmentPreview ?? 'à vista')
                  }
                  onChange={e => {
                    const raw = e.target.value.replace(/\D/g, '').slice(0, 2);
                    setInstallmentDraft(raw);
                    update('installmentCount', raw === '' ? 1 : Number(raw));
                  }}
                  className='min-h-11'
                />
              </div>
            )}
          </div>
        )}

        <fieldset className='space-y-2'>
          <legend className='mb-2 text-sm font-medium text-foreground'>
            {isCard
              ? 'Data da compra'
              : isExpense
                ? 'Vencimento'
                : 'Recebimento'}
          </legend>
          <div className='flex flex-wrap gap-2'>
            <button
              type='button'
              className={chipClasses(isToday)}
              aria-pressed={isToday}
              disabled={isSubmitting}
              onClick={() => setMainDate(today())}
            >
              Hoje
            </button>
            {isCard ? (
              <button
                type='button'
                className={chipClasses(isYesterday)}
                aria-pressed={isYesterday}
                disabled={isSubmitting}
                onClick={() => setMainDate(addDays(today(), -1))}
              >
                Ontem
              </button>
            ) : (
              <button
                type='button'
                className={chipClasses(isTomorrow)}
                aria-pressed={isTomorrow}
                disabled={isSubmitting}
                onClick={() => setMainDate(addDays(today(), 1))}
              >
                Amanhã
              </button>
            )}
            <DatePicker
              value={mainDate}
              onChange={date => date && setMainDate(atLocalNoon(date))}
              trigger={
                <button
                  type='button'
                  className={chipClasses(isCustomDate)}
                  aria-pressed={isCustomDate}
                  disabled={isSubmitting}
                >
                  <CalendarBlankIcon className='size-4' />
                  {isCustomDate
                    ? format(mainDate, "d 'de' MMM", { locale: ptBR })
                    : 'Outra data'}
                </button>
              }
            />
          </div>
          {isCard && (
            <p className='text-sm text-muted-foreground'>
              Vence em{' '}
              {format(computedDueDate, "d 'de' MMMM", { locale: ptBR })}
            </p>
          )}
          <FieldMessage error={errors.dueDate?.[0] || errors.issueDate?.[0]} />
        </fieldset>

        {!isCard && (
          <div className='space-y-2'>
            {isExpense && (
              <SwitchField
                checked={values.isPaid}
                onCheckedChange={checked => update('isPaid', checked)}
                label='Já está paga'
                description='Marque se você já pagou esta conta'
                icon={<CheckCircleIcon weight='bold' />}
                disabled={isSubmitting}
              />
            )}
            <SwitchField
              checked={values.isRecurring}
              onCheckedChange={checked => update('isRecurring', checked)}
              label='Repetir todo mês'
              description={`${isExpense ? 'Conta' : 'Receita'} fixa, como aluguel ou salário`}
              icon={<ArrowsClockwiseIcon weight='bold' />}
              disabled={isSubmitting}
            />
          </div>
        )}

        {!isCard && (
          <div>
            <button
              type='button'
              onClick={() => setShowMore(v => !v)}
              aria-expanded={showMore}
              className='flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
            >
              <CaretDownIcon
                className={cn(
                  'size-4 transition-transform duration-200',
                  showMore && 'rotate-180'
                )}
                weight='bold'
              />
              Mais opções
            </button>
            {showMore && (
              <div className='mt-3 animate-fade-in'>
                <DatePicker
                  label='Data de emissão'
                  value={effectiveIssueDate}
                  onChange={date =>
                    date && update('issueDate', atLocalNoon(date))
                  }
                  error={errors.issueDate?.[0]}
                  helperText='Quando a cobrança foi gerada. Por padrão, hoje.'
                  disabled={isSubmitting}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className='flex shrink-0 flex-col-reverse gap-2 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:px-6'>
        {onCancel && (
          <Button
            type='button'
            variant='ghost'
            onClick={onCancel}
            disabled={isSubmitting}
            className='sm:mr-auto'
          >
            Cancelar
          </Button>
        )}
        {mode === 'create' && (
          <Button
            type='submit'
            variant='outline'
            disabled={isSubmitting}
            onClick={() => {
              addAnotherRef.current = true;
            }}
          >
            Salvar e nova
          </Button>
        )}
        <Button
          type='submit'
          size='md'
          isLoading={isSubmitting}
          loadingText='Salvando...'
          className={cn(
            !onCancel && mode !== 'create' && 'w-full sm:w-auto sm:ml-auto'
          )}
        >
          {mode === 'create'
            ? isCard
              ? 'Adicionar compra'
              : `Adicionar ${typeLabel}`
            : 'Salvar alterações'}
        </Button>
      </div>
    </form>
  );
};
