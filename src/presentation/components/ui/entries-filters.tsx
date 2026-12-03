'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  SlidersHorizontalIcon,
  XIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import type { CategoryModel } from '@/domain/models/category';
import { Input } from './input';
import { SimpleSelect } from './select';
import { SegmentedControl } from './segmented-control';
import { Button } from './button';

type EntryTypeFilter = 'all' | 'EXPENSE' | 'INCOME';

interface EntriesFiltersProps {
  categories: CategoryModel[];
}

const DEFAULTS = {
  category: 'all',
  entryType: 'all',
  sort: 'dueDate',
  order: 'desc',
  search: '',
};

export const EntriesFilters: React.FC<EntriesFiltersProps> = ({
  categories,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const read = (key: keyof typeof DEFAULTS) =>
    searchParams.get(key) || DEFAULTS[key];

  const [search, setSearch] = useState(read('search'));
  const entryType = read('entryType') as EntryTypeFilter;
  const category = read('category');
  const sort = read('sort');
  const order = read('order');

  const advancedCount = [
    category !== DEFAULTS.category,
    sort !== DEFAULTS.sort || order !== DEFAULTS.order,
  ].filter(Boolean).length;

  const [showAdvanced, setShowAdvanced] = useState(advancedCount > 0);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    []
  );

  const update = (changes: Partial<typeof DEFAULTS>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value && value !== DEFAULTS[key as keyof typeof DEFAULTS]) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    params.delete('page');
    const query = params.toString();
    router.push(query ? `/entries?${query}` : '/entries', { scroll: false });
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => update({ search: value.trim() }),
      400
    );
  };

  const hasFilters =
    advancedCount > 0 || entryType !== 'all' || search.trim() !== '';

  const clearAll = () => {
    setSearch('');
    update({ ...DEFAULTS });
  };

  const categoryOptions = [
    { value: 'all', label: 'Todas as categorias' },
    ...categories
      .filter(c => entryType === 'all' || c.type === entryType)
      .map(c => ({ value: c.id, label: c.name })),
  ];

  return (
    <div className='flex flex-col'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
        <div className='min-w-0 flex-1'>
          <Input
            type='search'
            value={search}
            onChange={event => handleSearch(event.target.value)}
            placeholder='Buscar por descrição'
            aria-label='Buscar transações'
            leadingIcon={<MagnifyingGlassIcon />}
          />
        </div>
        <div className='flex items-center gap-2'>
          <SegmentedControl<EntryTypeFilter>
            ariaLabel='Tipo de transação'
            value={entryType}
            onValueChange={value =>
              update({ entryType: value, category: 'all' })
            }
            className='flex-1 sm:flex-none'
            options={[
              { value: 'all', label: 'Todas' },
              { value: 'EXPENSE', label: 'Despesas' },
              { value: 'INCOME', label: 'Receitas' },
            ]}
          />
          <Button
            variant={showAdvanced ? 'secondary' : 'ghost'}
            size='icon'
            onClick={() => setShowAdvanced(value => !value)}
            aria-expanded={showAdvanced}
            aria-label='Mais filtros'
            title='Mais filtros'
            className='relative size-11'
          >
            <SlidersHorizontalIcon weight='bold' />
            {advancedCount > 0 && (
              <span className='absolute right-2 top-2 size-2 rounded-full bg-primary' />
            )}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300',
          showAdvanced
            ? 'mt-3 grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0'
        )}
        inert={!showAdvanced}
      >
        <div className='overflow-hidden'>
          <div className='grid gap-3 pt-1 sm:grid-cols-3'>
            <SimpleSelect
              value={category}
              onValueChange={value => update({ category: value })}
              options={categoryOptions}
              aria-label='Categoria'
            />
            <SimpleSelect
              value={sort}
              onValueChange={value => update({ sort: value })}
              options={[
                { value: 'dueDate', label: 'Ordenar por vencimento' },
                { value: 'amount', label: 'Ordenar por valor' },
                { value: 'description', label: 'Ordenar por descrição' },
              ]}
              aria-label='Ordenação'
            />
            <SimpleSelect
              value={order}
              onValueChange={value => update({ order: value })}
              options={[
                { value: 'desc', label: 'Decrescente' },
                { value: 'asc', label: 'Crescente' },
              ]}
              aria-label='Ordem'
            />
          </div>
        </div>
      </div>

      {hasFilters && (
        <button
          type='button'
          onClick={clearAll}
          className='mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
        >
          <XIcon className='size-3.5' weight='bold' />
          Limpar filtros
        </button>
      )}
    </div>
  );
};
