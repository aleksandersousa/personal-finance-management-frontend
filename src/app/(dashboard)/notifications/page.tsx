import { NotificationsPage } from '@/presentation/pages';
import {
  getAllCategories,
  getMonthlySummary,
} from '@/presentation/actions/dashboard/cached-loaders';
import { getCurrentMonth, isRedirectError } from '@/presentation/helpers';
import { ErrorState } from '@/presentation/components/error-reload-button';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Avisos · Finanças',
  description: 'Contas atrasadas e próximas do vencimento',
};

export default async function NotificationsRoute() {
  try {
    const [summary, categories] = await Promise.all([
      getMonthlySummary(getCurrentMonth()),
      getAllCategories().catch(error => {
        if (isRedirectError(error)) throw error;
        return null;
      }),
    ]);

    return (
      <NotificationsPage
        summary={summary}
        categories={categories?.data ?? []}
      />
    );
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error('Error loading notifications:', error);
    return <ErrorState title='Não foi possível carregar seus avisos' />;
  }
}
