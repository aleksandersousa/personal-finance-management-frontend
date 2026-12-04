import { notFound } from 'next/navigation';
import { loadStatementAction } from '@/presentation/actions';
import { StatementDetail } from '@/presentation/components/client/statement-detail';
import { ErrorState } from '@/presentation/components/error-reload-button';
import { isRedirectError } from '@/presentation/helpers';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function StatementPage({ params }: PageProps) {
  const { id } = await params;
  if (!id?.trim()) notFound();

  try {
    const statement = await loadStatementAction(id);
    if (!statement) notFound();
    return <StatementDetail statement={statement} />;
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorState title='Não foi possível carregar a fatura' />;
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return {
    title: 'Fatura · Finanças',
    description: `Detalhe da fatura ${id}`,
  };
}
