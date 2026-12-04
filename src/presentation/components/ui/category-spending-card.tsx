import React from 'react';
import Link from 'next/link';
import { ChartPieSliceIcon } from '@phosphor-icons/react/dist/ssr';
import type { CategorySpending } from '@/presentation/helpers/bills';
import { formatCurrency } from '@/lib/utils';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from './card';
import { Money } from './money';
import { EmptyState } from './empty-state';

export interface CategorySpendingCardProps {
  total: number;
  categories: CategorySpending[];
  month?: string;
}

const formatPct = (value: number) =>
  value < 1 && value > 0 ? '<1%' : `${Math.round(value)}%`;

export const CategorySpendingCard: React.FC<CategorySpendingCardProps> = ({
  total,
  categories,
  month,
}) => (
  <Card className='flex h-full w-full flex-col animate-fade-up [animation-delay:120ms]'>
    <CardHeader>
      <CardTitle>Gastos por categoria</CardTitle>
      {total > 0 && (
        <CardAction>
          <Money cents={total} className='text-sm text-muted-foreground' />
        </CardAction>
      )}
    </CardHeader>
    <CardContent className='flex flex-1 flex-col'>
      {categories.length === 0 ? (
        <EmptyState
          className='flex-1 py-8'
          icon={<ChartPieSliceIcon weight='duotone' />}
          title='Sem gastos categorizados'
          description='Quando você registrar despesas, a divisão por categoria aparece aqui.'
        />
      ) : (
        <>
          <div
            role='img'
            aria-label={categories
              .map(c => `${c.name} ${formatPct(c.percentage)}`)
              .join(', ')}
            className='flex h-3 w-full gap-0.5 overflow-hidden rounded-full'
          >
            {categories.map(category => (
              <div
                key={category.id}
                className='h-full first:rounded-l-full last:rounded-r-full'
                style={{
                  width: `${Math.max(category.percentage, 1.5)}%`,
                  backgroundColor: category.color,
                }}
              />
            ))}
          </div>

          <ul className='mt-5 space-y-1'>
            {categories.map(category => {
              const href =
                month && category.id !== 'others'
                  ? `/entries?month=${encodeURIComponent(month)}&category=${encodeURIComponent(category.id)}&entryType=EXPENSE`
                  : null;
              const content = (
                <>
                  <span
                    aria-hidden='true'
                    className='size-2.5 shrink-0 rounded-full'
                    style={{ backgroundColor: category.color }}
                  />
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-medium text-foreground'>
                      {category.name}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      <Money cents={category.total} />
                      {category.unpaid > 0 && (
                        <span className='text-warning'>
                          {' '}
                          · {formatCurrency(category.unpaid)} a pagar
                        </span>
                      )}
                    </p>
                  </div>
                  <span className='money text-sm font-semibold text-foreground'>
                    {formatPct(category.percentage)}
                  </span>
                </>
              );

              return (
                <li key={category.id}>
                  {href ? (
                    <Link
                      href={href}
                      className='flex items-center gap-3 rounded-xl px-2 py-2 -mx-2 transition-colors hover:bg-surface-muted'
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className='flex items-center gap-3 rounded-xl px-2 py-2 -mx-2'>
                      {content}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <Link
            href='/categories'
            className='mt-3 inline-flex text-sm font-medium text-primary hover:underline'
          >
            Gerenciar categorias
          </Link>
        </>
      )}
    </CardContent>
  </Card>
);
