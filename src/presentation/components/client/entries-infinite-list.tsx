'use client';

import React, { useCallback } from 'react';
import { InfiniteScrollList } from './infinite-scroll-list';
import { EntryListItem } from './entry-list-item';
import { EntryModel } from '@/domain/models';
import { LoadEntriesByMonthResult } from '@/domain/usecases';

type EntriesFilters = {
  month: string;
  category?: string;
  entryType?: 'INCOME' | 'EXPENSE';
  search?: string;
  sort?: 'dueDate' | 'amount' | 'description';
  order?: 'asc' | 'desc';
};

type EntriesInfiniteListProps = {
  initialResult: LoadEntriesByMonthResult;
  filters: EntriesFilters;
  colorsById?: Record<string, string>;
};

export const EntriesInfiniteList: React.FC<EntriesInfiniteListProps> = ({
  initialResult,
  filters,
  colorsById = {},
}) => {
  const { month, category, entryType, search, sort, order } = filters;
  const limit = initialResult.pagination.limit;

  const loadPage = useCallback(
    async (
      page: number
    ): Promise<{
      items: EntryModel[];
      page: number;
      totalPages: number;
      total: number;
    }> => {
      const params = new URLSearchParams({
        month,
        page: String(page),
        limit: String(limit),
      });

      if (category) params.append('category', category);
      if (entryType) params.append('entryType', entryType);
      if (search && search.trim()) params.append('search', search.trim());
      if (sort) params.append('sort', sort);
      if (order) params.append('order', order);

      const response = await fetch(
        `/api/frontend/entries?${params.toString()}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to load more entries: ${response.status}`);
      }

      const result = (await response.json()) as LoadEntriesByMonthResult;

      return {
        items: result.data,
        page: result.pagination.page,
        totalPages: result.pagination.totalPages,
        total: result.pagination.total,
      };
    },
    [month, category, entryType, search, sort, order, limit]
  );

  return (
    <InfiniteScrollList<EntryModel>
      initialItems={initialResult.data}
      initialPage={initialResult.pagination.page}
      totalPages={initialResult.pagination.totalPages}
      limit={limit}
      total={initialResult.pagination.total}
      loadPage={loadPage}
      renderItem={entry => (
        <EntryListItem
          key={entry.id}
          entry={entry}
          categoryColor={entry.categoryId ? colorsById[entry.categoryId] : null}
          listMonthFilter={filters.month}
        />
      )}
    />
  );
};
