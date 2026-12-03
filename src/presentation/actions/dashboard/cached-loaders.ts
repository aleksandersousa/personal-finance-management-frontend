import { cache } from 'react';
import { loadMonthlySummaryAction } from './load-monthly-summary-action';
import { loadCategoriesAction } from '../categories/load-categories-action';

export const getMonthlySummary = cache((month: string) =>
  loadMonthlySummaryAction(month, true)
);

export const getAllCategories = cache(() =>
  loadCategoriesAction({ includeStats: false, limit: 100 })
);
