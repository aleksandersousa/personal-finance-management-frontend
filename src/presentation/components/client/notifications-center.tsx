'use client';

import React, { useMemo } from 'react';
import {
  BellRingingIcon,
  CalendarDotsIcon,
  CheckCircleIcon,
  ClockIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { daysFromToday } from '@/presentation/helpers/month';
import {
  DUE_SOON_DAYS,
  UPCOMING_DAYS,
  type Bill,
} from '@/presentation/helpers/bills';
import { Card, CardContent } from '../ui/card';
import { EmptyState } from '../ui/empty-state';
import { Money } from '../ui/money';
import { BillRow } from './bill-row';
import { useBillPayment } from './use-bill-payment';

type GroupTone = 'danger' | 'warning' | 'neutral';

interface Group {
  id: string;
  title: string;
  description: string;
  tone: GroupTone;
  icon: React.ReactNode;
  bills: Bill[];
}

const toneClasses: Record<GroupTone, string> = {
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
  neutral: 'bg-surface-muted text-muted-foreground',
};

export const NotificationsCenter: React.FC<{ unpaid: Bill[] }> = ({
  unpaid,
}) => {
  const resetKey = useMemo(() => ({}), [unpaid]);
  const { setPaid, resolve, pendingIds } = useBillPayment(resetKey);

  const groups = useMemo<Group[]>(() => {
    const buckets: Record<string, Bill[]> = {
      overdue: [],
      today: [],
      soon: [],
      week: [],
      later: [],
    };

    unpaid.forEach(bill => {
      const days = daysFromToday(bill.dueDate);
      if (days < 0) buckets.overdue.push(bill);
      else if (days === 0) buckets.today.push(bill);
      else if (days <= DUE_SOON_DAYS) buckets.soon.push(bill);
      else if (days <= UPCOMING_DAYS) buckets.week.push(bill);
      else buckets.later.push(bill);
    });

    const all: Group[] = [
      {
        id: 'overdue',
        title: 'Atrasadas',
        description: 'Pague o quanto antes para evitar juros e multas.',
        tone: 'danger',
        icon: <WarningCircleIcon weight='bold' />,
        bills: buckets.overdue,
      },
      {
        id: 'today',
        title: 'Vencem hoje',
        description: 'Último dia para pagar sem atraso.',
        tone: 'warning',
        icon: <BellRingingIcon weight='bold' />,
        bills: buckets.today,
      },
      {
        id: 'soon',
        title: `Próximos ${DUE_SOON_DAYS} dias`,
        description: 'Já vale se programar para estas.',
        tone: 'warning',
        icon: <ClockIcon weight='bold' />,
        bills: buckets.soon,
      },
      {
        id: 'week',
        title: 'Nesta semana',
        description: `Vencem em até ${UPCOMING_DAYS} dias.`,
        tone: 'neutral',
        icon: <CalendarDotsIcon weight='bold' />,
        bills: buckets.week,
      },
      {
        id: 'later',
        title: 'Mais adiante neste mês',
        description: 'Sem pressa, mas não esqueça.',
        tone: 'neutral',
        icon: <CalendarDotsIcon weight='bold' />,
        bills: buckets.later,
      },
    ];

    return all.filter(group => group.bills.length > 0);
  }, [unpaid]);

  if (groups.length === 0) {
    return (
      <Card>
        <EmptyState
          tone='success'
          icon={<CheckCircleIcon weight='fill' />}
          title='Tudo em dia'
          description='Nenhuma conta pendente. Avisaremos aqui quando algo estiver para vencer.'
        />
      </Card>
    );
  }

  return (
    <div className='space-y-4'>
      {groups.map((group, index) => {
        const bills = group.bills.map(resolve);
        const remaining = bills
          .filter(bill => !bill.isPaid)
          .reduce((acc, bill) => acc + bill.amount, 0);

        return (
          <Card
            key={group.id}
            className='animate-fade-up'
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <CardContent className='px-3 py-3 sm:px-3'>
              <div className='flex items-start gap-3 px-2 pb-2 pt-1 sm:px-3'>
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5',
                    toneClasses[group.tone]
                  )}
                >
                  {group.icon}
                </span>
                <div className='min-w-0 flex-1'>
                  <h2
                    className={cn(
                      'text-sm font-semibold',
                      group.tone === 'danger'
                        ? 'text-danger'
                        : 'text-foreground'
                    )}
                  >
                    {group.title}
                    <span className='ml-1.5 font-normal text-muted-foreground'>
                      ({bills.length})
                    </span>
                  </h2>
                  <p className='text-xs text-muted-foreground'>
                    {group.description}
                  </p>
                </div>
                <Money
                  cents={remaining}
                  className={cn(
                    'text-sm font-semibold',
                    group.tone === 'danger' ? 'text-danger' : 'text-foreground'
                  )}
                />
              </div>
              <ul>
                {bills.map(bill => (
                  <BillRow
                    key={bill.id}
                    bill={bill}
                    isPending={pendingIds.has(bill.id)}
                    onTogglePaid={setPaid}
                  />
                ))}
              </ul>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
