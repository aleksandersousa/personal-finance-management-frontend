import React from 'react';
import Link from 'next/link';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/utils';
import {
  formatMonthLabel,
  getCurrentMonth,
  shiftMonth,
} from '@/presentation/helpers/month';

export interface MonthSwitcherProps {
  month: string;
  basePath: string;
  params?: Record<string, string | undefined>;
  className?: string;
}

const buildHref = (
  basePath: string,
  month: string,
  params: Record<string, string | undefined> = {}
) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && key !== 'month' && key !== 'page') search.set(key, value);
  });
  if (month !== getCurrentMonth()) search.set('month', month);
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
};

const arrowClasses =
  'inline-flex size-9 items-center justify-center rounded-[calc(var(--radius-control)-0.25rem)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground hover:shadow-elevated';

export const MonthSwitcher: React.FC<MonthSwitcherProps> = ({
  month,
  basePath,
  params,
  className,
}) => {
  const isCurrent = month === getCurrentMonth();
  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <nav
        aria-label='Selecionar mês'
        className='inline-flex items-center gap-0.5 rounded-[var(--radius-control)] bg-surface-muted p-1'
      >
        <Link
          href={buildHref(basePath, previous, params)}
          aria-label={`Ver ${formatMonthLabel(previous)}`}
          className={arrowClasses}
          scroll={false}
        >
          <CaretLeftIcon className='size-4' weight='bold' />
        </Link>
        <span className='min-w-[9.5rem] px-2 text-center text-sm font-semibold text-foreground'>
          {formatMonthLabel(month)}
        </span>
        <Link
          href={buildHref(basePath, next, params)}
          aria-label={`Ver ${formatMonthLabel(next)}`}
          className={arrowClasses}
          scroll={false}
        >
          <CaretRightIcon className='size-4' weight='bold' />
        </Link>
      </nav>
      {!isCurrent && (
        <Link
          href={buildHref(basePath, getCurrentMonth(), params)}
          className='inline-flex h-9 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-primary transition-colors hover:bg-primary-soft'
          scroll={false}
        >
          Mês atual
        </Link>
      )}
    </div>
  );
};
