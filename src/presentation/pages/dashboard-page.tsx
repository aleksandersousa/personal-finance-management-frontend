import React from 'react';
import type {
  CashFlowForecastModel,
  CategoryModel,
  MonthlySummaryModel,
} from '@/domain/models';
import {
  buildAlerts,
  buildCategorySpending,
  buildPaidBills,
  buildUnpaidBills,
  daysFromToday,
  formatMonthLabel,
  type BillAlerts,
} from '@/presentation/helpers';
import { MonthSwitcher } from '../components/ui/month-switcher';
import { MonthOverviewCard } from '../components/ui/month-overview-card';
import { CategorySpendingCard } from '../components/ui/category-spending-card';
import { AlertsStrip } from '../components/ui/alerts-strip';
import { BillsCard } from '../components/client/bills-card';

export interface DashboardPageProps {
  month: string;
  summary: MonthlySummaryModel;
  categories: CategoryModel[];
  forecast: CashFlowForecastModel | null;
  alerts: BillAlerts | null;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  month,
  summary,
  categories,
  forecast,
  alerts,
}) => {
  const colorsByName = Object.fromEntries(
    categories.map(c => [c.name, c.color])
  );
  const colorsById = Object.fromEntries(categories.map(c => [c.id, c.color]));

  const unpaid = buildUnpaidBills(summary, colorsByName);
  const paid = buildPaidBills(summary.openExpenses?.paid ?? [], colorsByName);
  const overdue = unpaid.filter(bill => daysFromToday(bill.dueDate) < 0);

  const breakdownItems =
    summary.categoryBreakdown?.allItems ??
    summary.categoryBreakdown?.items ??
    [];
  const spending = buildCategorySpending(breakdownItems, colorsById);

  const monthName = formatMonthLabel(month, { withYear: false });

  return (
    <div className='space-y-5'>
      <header className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-sm font-medium text-muted-foreground'>
            Visão geral
          </p>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]'>
            {formatMonthLabel(month)}
          </h1>
        </div>
        <MonthSwitcher month={month} basePath='/dashboard' />
      </header>

      {alerts && <AlertsStrip alerts={alerts} />}

      <MonthOverviewCard
        monthName={monthName}
        paid={summary.summary.totalPaidExpenses}
        unpaid={summary.summary.totalUnpaidExpenses}
        overdueAmount={overdue.reduce((acc, bill) => acc + bill.amount, 0)}
        overdueCount={overdue.length}
        income={summary.summary.totalIncome}
        pendingIncome={summary.summary.totalPendingIncome ?? 0}
        balance={summary.summary.balance}
        cash={summary.accumulated.realBalance}
        forecast={
          forecast?.summary
            ? {
                finalBalance: forecast.summary.finalBalance,
                months: forecast.forecastPeriod.monthsCount,
              }
            : null
        }
      />

      <div className='grid gap-5 lg:grid-cols-5'>
        <div className='lg:col-span-3 lg:flex'>
          <BillsCard unpaid={unpaid} paid={paid} month={month} />
        </div>
        <div className='lg:col-span-2 lg:flex'>
          <CategorySpendingCard
            total={spending.total}
            categories={spending.categories}
            month={month}
          />
        </div>
      </div>
    </div>
  );
};

export const buildDashboardAlerts = (summary: MonthlySummaryModel) =>
  buildAlerts(buildUnpaidBills(summary));
