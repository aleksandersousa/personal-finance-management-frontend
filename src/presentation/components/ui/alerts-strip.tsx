import React from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  BellRingingIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react/dist/ssr';
import type { BillAlerts } from '@/presentation/helpers/bills';
import { formatCurrency, cn } from '@/lib/utils';

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

export const AlertsStrip: React.FC<{
  alerts: BillAlerts;
  className?: string;
}> = ({ alerts, className }) => {
  const { overdue, dueToday, dueSoon } = alerts;
  if (overdue.count + dueToday.count + dueSoon.count === 0) return null;

  const isDanger = overdue.count > 0;
  const Icon = isDanger ? WarningCircleIcon : BellRingingIcon;

  const headline = isDanger
    ? `${plural(overdue.count, 'conta atrasada', 'contas atrasadas')} · ${formatCurrency(overdue.amount)}`
    : dueToday.count > 0
      ? `${plural(dueToday.count, 'conta vence', 'contas vencem')} hoje · ${formatCurrency(dueToday.amount)}`
      : `${plural(dueSoon.count, 'conta vence', 'contas vencem')} nos próximos dias · ${formatCurrency(dueSoon.amount)}`;

  const details = [
    isDanger && dueToday.count > 0 && `${dueToday.count} vence hoje`,
    (isDanger || dueToday.count > 0) &&
      dueSoon.count > 0 &&
      `${dueSoon.count} nos próximos 3 dias`,
  ].filter(Boolean);

  return (
    <Link
      href='/notifications'
      role='status'
      className={cn(
        'glass group flex items-center gap-3 rounded-2xl px-4 py-3 transition-shadow hover:shadow-elevated animate-fade-up',
        className
      )}
    >
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          isDanger
            ? 'bg-danger-soft text-danger'
            : 'bg-warning-soft text-warning'
        )}
      >
        <Icon className='size-5' weight='bold' />
      </span>
      <span className='min-w-0 flex-1'>
        <span
          className={cn(
            'block text-sm font-semibold',
            isDanger ? 'text-danger' : 'text-foreground'
          )}
        >
          {headline}
        </span>
        {details.length > 0 && (
          <span className='block text-xs text-muted-foreground'>
            {details.join(' · ')}
          </span>
        )}
      </span>
      <span className='hidden items-center gap-1 text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground sm:inline-flex'>
        Ver avisos
        <ArrowRightIcon className='size-3.5' weight='bold' />
      </span>
      <ArrowRightIcon
        className='size-4 text-muted-foreground sm:hidden'
        weight='bold'
      />
    </Link>
  );
};
