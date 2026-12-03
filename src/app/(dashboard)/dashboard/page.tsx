import { DashboardPage, buildDashboardAlerts } from '@/presentation/pages';
import {
  loadCashFlowForecastAction,
  loadEntriesByMonthAction,
} from '@/presentation/actions';
import {
  getAllCategories,
  getMonthlySummary,
} from '@/presentation/actions/dashboard/cached-loaders';
import {
  formatMonthLabel,
  getCurrentMonth,
  isRedirectError,
  isValidMonth,
} from '@/presentation/helpers';
import { ErrorState } from '@/presentation/components/error-reload-button';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{
    month?: string;
    forecastMonths?: string;
  }>;
}

const settledValue = <T,>(result: PromiseSettledResult<T>): T | null => {
  if (result.status === 'fulfilled') return result.value;
  if (isRedirectError(result.reason)) throw result.reason;
  console.error('Dashboard partial load error:', result.reason);
  return null;
};

export default async function DashboardPageRoute({ searchParams }: PageProps) {
  const { month: monthParam, forecastMonths } = await searchParams;
  const currentMonth = getCurrentMonth();
  const month = isValidMonth(monthParam) ? monthParam : currentMonth;
  const forecastCount = forecastMonths
    ? Math.min(Math.max(parseInt(forecastMonths, 10) || 6, 1), 12)
    : 6;

  try {
    const [
      summaryResult,
      categoriesResult,
      paidResult,
      forecastResult,
      currentResult,
    ] = await Promise.allSettled([
      getMonthlySummary(month),
      getAllCategories(),
      loadEntriesByMonthAction({
        month,
        entryType: 'EXPENSE',
        limit: '100',
        sort: 'dueDate',
        order: 'asc',
      }),
      loadCashFlowForecastAction(forecastCount, true, false),
      getMonthlySummary(currentMonth),
    ]);

    if (summaryResult.status === 'rejected') {
      throw summaryResult.reason;
    }

    const currentSummary = settledValue(currentResult);

    return (
      <DashboardPage
        month={month}
        summary={summaryResult.value}
        categories={settledValue(categoriesResult)?.data ?? []}
        paidEntries={settledValue(paidResult)?.data ?? []}
        forecast={settledValue(forecastResult)}
        alerts={currentSummary ? buildDashboardAlerts(currentSummary) : null}
      />
    );
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    console.error('Error loading dashboard:', error);
    return <ErrorState title='Não foi possível carregar seu mês' />;
  }
}

export async function generateMetadata({ searchParams }: PageProps) {
  const { month } = await searchParams;
  const label = formatMonthLabel(
    isValidMonth(month) ? month : getCurrentMonth()
  );

  return {
    title: `${label} · Finanças`,
    description: `Resumo das despesas de ${label}`,
  };
}
