import React from 'react';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/utils';
import { Card } from './card';
import { Money } from './money';
import { Badge } from './badge';

export interface MonthOverviewCardProps {
  monthName: string;
  paid: number;
  unpaid: number;
  overdueAmount: number;
  overdueCount: number;
  income: number;
  pendingIncome?: number;
  balance: number;
  cash: number;
  forecast?: { finalBalance: number; months: number } | null;
}

const LegendItem: React.FC<{
  dotClass: string;
  label: string;
  cents: number;
  valueClass?: string;
}> = ({ dotClass, label, cents, valueClass }) => (
  <div className='flex min-w-0 items-center gap-2'>
    <span
      aria-hidden='true'
      className={cn('size-2 shrink-0 rounded-full', dotClass)}
    />
    <span className='text-sm text-muted-foreground'>{label}</span>
    <Money cents={cents} className={cn('text-sm font-medium', valueClass)} />
  </div>
);

const Stat: React.FC<{
  label: string;
  cents: number;
  tone?: 'auto' | 'neutral';
  hint?: string;
  pendingCents?: number;
}> = ({ label, cents, tone = 'neutral', hint, pendingCents = 0 }) => (
  <div className='min-w-0 rounded-2xl bg-surface-muted/70 px-4 py-3'>
    <p className='text-xs font-medium text-muted-foreground'>{label}</p>
    <Money
      cents={cents}
      className={cn(
        'mt-1 block truncate text-base font-semibold',
        tone === 'auto' && cents < 0 ? 'text-danger' : 'text-foreground'
      )}
    />
    {pendingCents > 0 && (
      <p className='mt-0.5 text-xs text-subtle-foreground'>
        A receber{' '}
        <Money cents={pendingCents} className='font-medium text-foreground' />
      </p>
    )}
    {hint && <p className='mt-0.5 text-xs text-subtle-foreground'>{hint}</p>}
  </div>
);

export const MonthOverviewCard: React.FC<MonthOverviewCardProps> = ({
  monthName,
  paid,
  unpaid,
  overdueAmount,
  overdueCount,
  income,
  pendingIncome = 0,
  balance,
  cash,
  forecast,
}) => {
  const total = paid + unpaid;
  const paidPct = total > 0 ? Math.round((paid / total) * 100) : 0;
  const allPaid = total > 0 && unpaid === 0;

  return (
    <Card className='animate-fade-up overflow-hidden'>
      <div className='grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10'>
        <div className='min-w-0'>
          <div className='flex items-center justify-between gap-3'>
            <p className='text-sm font-medium text-muted-foreground'>
              Despesas de {monthName.toLowerCase()}
            </p>
            {allPaid ? (
              <Badge variant='success'>
                <CheckCircleIcon weight='fill' />
                Tudo pago
              </Badge>
            ) : (
              total > 0 && <Badge variant='neutral'>{paidPct}% pago</Badge>
            )}
          </div>

          <Money
            cents={total}
            className='mt-2 block text-[2.25rem] font-semibold leading-tight tracking-tight text-foreground sm:text-display'
          />
          <p className='mt-1 text-sm text-muted-foreground'>
            {unpaid > 0 ? (
              <>
                Falta pagar{' '}
                <Money
                  cents={unpaid}
                  className='font-semibold text-foreground'
                />
              </>
            ) : total > 0 ? (
              'Nenhuma conta pendente neste mês'
            ) : (
              'Nenhuma despesa registrada neste mês'
            )}
          </p>

          <div
            className='mt-6 flex h-2.5 w-full overflow-hidden rounded-full bg-foreground/[0.07]'
            role='progressbar'
            aria-label='Progresso de pagamento do mês'
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={paidPct}
          >
            <div
              className='h-full rounded-full bg-success-solid transition-[width] duration-700 ease-out'
              style={{ width: `${paidPct}%` }}
            />
          </div>

          <div className='mt-4 flex flex-wrap gap-x-6 gap-y-2'>
            <LegendItem dotClass='bg-success-solid' label='Pago' cents={paid} />
            <LegendItem
              dotClass='bg-foreground/20'
              label='A pagar'
              cents={unpaid}
            />
            {overdueAmount > 0 && (
              <LegendItem
                dotClass='bg-danger-solid'
                label={`Em atraso (${overdueCount})`}
                cents={overdueAmount}
                valueClass='text-danger'
              />
            )}
          </div>
        </div>

        <div className='grid grid-cols-2 content-start gap-3 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0'>
          <Stat
            label='Receitas do mês'
            cents={income}
            pendingCents={pendingIncome}
          />
          <Stat label='Saldo do mês' cents={balance} tone='auto' />
          <Stat label='Em caixa' cents={cash} tone='auto' />
          {forecast ? (
            <Stat
              label={`Saldo em ${forecast.months} meses`}
              cents={forecast.finalBalance}
              tone='auto'
              hint='Projeção'
            />
          ) : (
            <Stat label='Total pago' cents={paid} />
          )}
        </div>
      </div>
    </Card>
  );
};
