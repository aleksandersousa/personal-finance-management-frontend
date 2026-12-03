'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  PaletteIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import type { CategoryFormData } from '@/infra/validation';
import { makeCategoryFormValidator } from '@/main/factories/validation';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Input, FieldLabel, FieldMessage } from '../ui/input';
import { SegmentedControl } from '../ui/segmented-control';

const PRESET_COLORS = [
  '#3B82F6',
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#EF4444',
  '#F97316',
  '#F59E0B',
  '#84CC16',
  '#10B981',
  '#14B8A6',
  '#06B6D4',
  '#64748B',
];

type CategoryKind = 'EXPENSE' | 'INCOME';

export interface CategoryFormValues {
  name: string;
  description: string;
  type: CategoryKind;
  color: string;
}

export interface CategoryFormProps {
  mode: 'create' | 'edit';
  initialValues?: Partial<CategoryFormValues>;
  isSubmitting?: boolean;
  generalError?: string;
  onSubmit: (data: CategoryFormData) => void;
  onCancel?: () => void;
}

const normalizeHex = (raw: string) => {
  const clean = raw.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
  return `#${clean}`.toUpperCase();
};

export const CategoryForm: React.FC<CategoryFormProps> = ({
  mode,
  initialValues,
  isSubmitting = false,
  generalError,
  onSubmit,
  onCancel,
}) => {
  const validator = useMemo(() => makeCategoryFormValidator(), []);
  const [values, setValues] = useState<CategoryFormValues>({
    name: initialValues?.name ?? '',
    description: initialValues?.description ?? '',
    type: initialValues?.type ?? 'EXPENSE',
    color: (initialValues?.color ?? PRESET_COLORS[0]).toUpperCase(),
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const update = <K extends keyof CategoryFormValues>(
    field: K,
    value: CategoryFormValues[K]
  ) => {
    setValues(prev => ({ ...prev, [field]: value }));
    if (errors[field as string]?.length) {
      setErrors(prev => ({ ...prev, [field]: [] }));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = validator.validate({
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      type: values.type,
      color: values.color,
    });
    if (!result.success) {
      setErrors(result.errors || {});
      return;
    }
    onSubmit(result.data!);
  };

  const isPreset = PRESET_COLORS.includes(values.color);
  const isValidColor = /^#[0-9A-F]{6}$/.test(values.color);

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className='space-y-6 px-5 pb-6 sm:px-6'>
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

        <div className='flex items-center gap-3 rounded-2xl bg-surface-muted px-4 py-3'>
          <span
            className='size-10 shrink-0 rounded-xl shadow-sm transition-colors'
            style={{ backgroundColor: isValidColor ? values.color : undefined }}
            aria-hidden='true'
          />
          <div className='min-w-0'>
            <p className='truncate text-sm font-semibold text-foreground'>
              {values.name.trim() || 'Nova categoria'}
            </p>
            <p className='text-xs text-muted-foreground'>
              {values.type === 'EXPENSE' ? 'Despesa' : 'Receita'}
            </p>
          </div>
        </div>

        <div className='space-y-1.5'>
          <FieldLabel required>Tipo</FieldLabel>
          <SegmentedControl<CategoryKind>
            ariaLabel='Tipo de categoria'
            value={values.type}
            onValueChange={value => update('type', value)}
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
          <FieldMessage error={errors.type?.[0]} />
        </div>

        <Input
          label='Nome'
          required
          autoFocus={mode === 'create'}
          value={values.name}
          onChange={e => update('name', e.target.value)}
          placeholder={
            values.type === 'EXPENSE' ? 'Ex.: Moradia, Mercado' : 'Ex.: Salário'
          }
          error={errors.name?.[0]}
          disabled={isSubmitting}
          maxLength={100}
        />

        <fieldset className='space-y-2'>
          <legend className='mb-2 text-sm font-medium text-foreground'>
            Cor
            <span className='ml-0.5 text-danger' aria-hidden='true'>
              *
            </span>
          </legend>
          <div
            role='radiogroup'
            aria-label='Cor'
            className='flex flex-wrap gap-2'
          >
            {PRESET_COLORS.map(color => {
              const active = values.color === color;
              return (
                <button
                  key={color}
                  type='button'
                  role='radio'
                  aria-checked={active}
                  aria-label={color}
                  disabled={isSubmitting}
                  onClick={() => update('color', color)}
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full text-white transition-[transform,box-shadow] duration-200 hover:scale-105',
                    active &&
                      'ring-2 ring-foreground/70 ring-offset-2 ring-offset-surface'
                  )}
                  style={{ backgroundColor: color }}
                >
                  {active && <CheckIcon className='size-4' weight='bold' />}
                </button>
              );
            })}
            <label
              className={cn(
                'relative flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-input text-muted-foreground transition-colors hover:bg-surface-muted',
                !isPreset &&
                  isValidColor &&
                  'ring-2 ring-foreground/70 ring-offset-2 ring-offset-surface border-transparent text-white'
              )}
              style={
                !isPreset && isValidColor
                  ? { backgroundColor: values.color }
                  : undefined
              }
              title='Cor personalizada'
            >
              <PaletteIcon className='size-4' weight='bold' />
              <input
                type='color'
                value={isValidColor ? values.color : '#000000'}
                onChange={e => update('color', e.target.value.toUpperCase())}
                disabled={isSubmitting}
                className='absolute inset-0 cursor-pointer opacity-0'
                aria-label='Escolher cor personalizada'
              />
            </label>
          </div>
          {!isPreset && (
            <Input
              value={values.color}
              onChange={e => update('color', normalizeHex(e.target.value))}
              placeholder='#000000'
              aria-label='Código hexadecimal da cor'
              className='money max-w-[10rem]'
              disabled={isSubmitting}
            />
          )}
          <FieldMessage error={errors.color?.[0]} />
        </fieldset>

        <Input
          label='Descrição'
          value={values.description}
          onChange={e => update('description', e.target.value)}
          placeholder='Opcional'
          error={errors.description?.[0]}
          disabled={isSubmitting}
          maxLength={255}
        />
      </div>

      <div className='flex flex-col-reverse gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-end sm:px-6'>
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
        <Button
          type='submit'
          isLoading={isSubmitting}
          loadingText='Salvando...'
        >
          {mode === 'create' ? 'Criar categoria' : 'Salvar alterações'}
        </Button>
      </div>
    </form>
  );
};
