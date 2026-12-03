'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Input } from '../ui/input';
import { SegmentedControl } from '../ui/segmented-control';

type TypeFilter = 'all' | 'EXPENSE' | 'INCOME';

export const CategoriesFilters: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const type = (searchParams.get('type') || 'all') as TypeFilter;

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    []
  );

  const update = (changes: { type?: TypeFilter; search?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value && value !== 'all') params.set(key, value);
      else params.delete(key);
    });
    params.delete('page');
    const query = params.toString();
    router.push(query ? `/categories?${query}` : '/categories', {
      scroll: false,
    });
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => update({ search: value.trim() }),
      400
    );
  };

  return (
    <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
      <div className='min-w-0 flex-1'>
        <Input
          type='search'
          value={search}
          onChange={event => handleSearch(event.target.value)}
          placeholder='Buscar categoria'
          aria-label='Buscar categorias'
          leadingIcon={<MagnifyingGlassIcon />}
        />
      </div>
      <SegmentedControl<TypeFilter>
        ariaLabel='Tipo de categoria'
        value={type}
        onValueChange={value => update({ type: value })}
        options={[
          { value: 'all', label: 'Todas' },
          { value: 'EXPENSE', label: 'Despesas' },
          { value: 'INCOME', label: 'Receitas' },
        ]}
      />
    </div>
  );
};
