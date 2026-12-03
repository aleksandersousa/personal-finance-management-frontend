import React from 'react';
import type { CategoryModel, MonthlySummaryModel } from '@/domain/models';
import { buildAlerts, buildUnpaidBills } from '@/presentation/helpers';
import { formatCurrency } from '@/lib/utils';
import { PageHeader } from '../components/ui/page-header';
import { NotificationsCenter } from '../components/client/notifications-center';

export interface NotificationsPageProps {
  summary: MonthlySummaryModel;
  categories: CategoryModel[];
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  summary,
  categories,
}) => {
  const colorsByName = Object.fromEntries(
    categories.map(c => [c.name, c.color])
  );
  const unpaid = buildUnpaidBills(summary, colorsByName);
  const alerts = buildAlerts(unpaid);

  const description =
    alerts.attentionCount > 0
      ? `${alerts.attentionCount} ${alerts.attentionCount === 1 ? 'conta precisa' : 'contas precisam'} de atenção · ${formatCurrency(
          alerts.overdue.amount + alerts.dueToday.amount + alerts.dueSoon.amount
        )}`
      : 'Contas atrasadas e próximas do vencimento aparecem aqui.';

  return (
    <div className='mx-auto max-w-3xl'>
      <PageHeader title='Avisos' description={description} />
      <NotificationsCenter unpaid={unpaid} />
    </div>
  );
};
