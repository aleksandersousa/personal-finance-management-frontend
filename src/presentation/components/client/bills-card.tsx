'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  PlusIcon,
  ReceiptIcon,
} from '@phosphor-icons/react';
import { daysFromToday } from '@/presentation/helpers/month';
import type { Bill } from '@/presentation/helpers/bills';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { SegmentedControl } from '../ui/segmented-control';
import { EmptyState } from '../ui/empty-state';
import { Button } from '../ui/button';
import { Money } from '../ui/money';
import { BillRow } from './bill-row';
import { useBillPayment } from './use-bill-payment';
import { useQuickAdd } from './quick-add-provider';

type Tab = 'pending' | 'paid';

const INITIAL_VISIBLE = 8;

const byDueDate = (a: Bill, b: Bill) =>
  new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();

const sum = (bills: Bill[]) => bills.reduce((acc, b) => acc + b.amount, 0);

export interface BillsCardProps {
  unpaid: Bill[];
  paid: Bill[];
  month: string;
}

const Section: React.FC<{
  title: string;
  tone?: 'danger' | 'neutral';
  bills: Bill[];
  children: React.ReactNode;
}> = ({ title, tone = 'neutral', bills, children }) => (
  <section>
    <div className='flex items-center justify-between px-2 pb-1 pt-3 sm:px-3'>
      <h3
        className={
          tone === 'danger'
            ? 'text-xs font-semibold uppercase tracking-wide text-danger'
            : 'text-xs font-semibold uppercase tracking-wide text-subtle-foreground'
        }
      >
        {title}
      </h3>
      <Money
        cents={sum(bills)}
        className={
          tone === 'danger'
            ? 'text-xs font-semibold text-danger'
            : 'text-xs text-subtle-foreground'
        }
      />
    </div>
    <ul>{children}</ul>
  </section>
);

export const BillsCard: React.FC<BillsCardProps> = ({
  unpaid,
  paid,
  month,
}) => {
  const [tab, setTab] = useState<Tab>('pending');
  const [expanded, setExpanded] = useState(false);
  const { openQuickAdd } = useQuickAdd();
  const resetKey = useMemo(() => ({}), [unpaid, paid]);
  const { setPaid, resolve, pendingIds } = useBillPayment(resetKey);

  const { pendingList, paidList } = useMemo(() => {
    const all = [...unpaid, ...paid].map(resolve);
    return {
      pendingList: all.filter(b => !b.isPaid).sort(byDueDate),
      paidList: all.filter(b => b.isPaid).sort(byDueDate),
    };
  }, [unpaid, paid, resolve]);

  const overdue = pendingList.filter(b => daysFromToday(b.dueDate) < 0);
  const upcoming = pendingList.filter(b => daysFromToday(b.dueDate) >= 0);

  const renderRows = (bills: Bill[]) =>
    bills.map(bill => (
      <BillRow
        key={bill.id}
        bill={bill}
        isPending={pendingIds.has(bill.id)}
        onTogglePaid={setPaid}
      />
    ));

  const currentList = tab === 'pending' ? pendingList : paidList;
  const hiddenCount = Math.max(currentList.length - INITIAL_VISIBLE, 0);

  const visibleOverdue = expanded ? overdue : overdue.slice(0, INITIAL_VISIBLE);
  const visibleUpcoming = expanded
    ? upcoming
    : upcoming.slice(0, Math.max(INITIAL_VISIBLE - visibleOverdue.length, 0));
  const visiblePaid = expanded ? paidList : paidList.slice(0, INITIAL_VISIBLE);

  return (
    <Card className='flex h-full w-full flex-col animate-fade-up [animation-delay:60ms]'>
      <CardHeader className='flex-wrap'>
        <CardTitle>Contas do mês</CardTitle>
        <SegmentedControl<Tab>
          size='sm'
          ariaLabel='Filtrar contas'
          value={tab}
          onValueChange={value => {
            setTab(value);
            setExpanded(false);
          }}
          options={[
            { value: 'pending', label: 'A pagar', count: pendingList.length },
            { value: 'paid', label: 'Pagas', count: paidList.length },
          ]}
        />
      </CardHeader>

      <CardContent className='px-3 pb-3 pt-2 sm:px-3'>
        {tab === 'pending' &&
          (pendingList.length === 0 ? (
            unpaid.length + paid.length === 0 ? (
              <EmptyState
                icon={<ReceiptIcon weight='duotone' />}
                title='Nenhuma conta neste mês'
                description='Registre suas despesas para acompanhar o que precisa pagar.'
                action={
                  <Button
                    onClick={() => openQuickAdd({ entryType: 'EXPENSE' })}
                  >
                    <PlusIcon weight='bold' />
                    Adicionar despesa
                  </Button>
                }
              />
            ) : (
              <EmptyState
                tone='success'
                icon={<CheckCircleIcon weight='fill' />}
                title='Tudo em dia'
                description='Você não tem contas pendentes neste mês.'
              />
            )
          ) : (
            <>
              {visibleOverdue.length > 0 && (
                <Section title='Atrasadas' tone='danger' bills={overdue}>
                  {renderRows(visibleOverdue)}
                </Section>
              )}
              {visibleUpcoming.length > 0 && (
                <Section title='A vencer' bills={upcoming}>
                  {renderRows(visibleUpcoming)}
                </Section>
              )}
            </>
          ))}

        {tab === 'paid' &&
          (paidList.length === 0 ? (
            <EmptyState
              icon={<ReceiptIcon weight='duotone' />}
              title='Nenhuma conta paga ainda'
              description='Toque no círculo ao lado de uma conta para marcá-la como paga.'
            />
          ) : (
            <ul className='pt-2'>{renderRows(visiblePaid)}</ul>
          ))}

        <div className='flex items-center justify-between gap-2 px-2 pt-2 sm:px-3'>
          {hiddenCount > 0 && !expanded ? (
            <button
              type='button'
              onClick={() => setExpanded(true)}
              className='text-sm font-medium text-primary hover:underline'
            >
              Mostrar mais {hiddenCount}
            </button>
          ) : (
            <span />
          )}
          <Link
            href={`/entries?month=${month}&entryType=EXPENSE`}
            className='inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
          >
            Todas as transações
            <ArrowRightIcon className='size-3.5' weight='bold' />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
