'use server';

import { revalidatePath } from 'next/cache';
import { makeRemoteToggleStatementPaymentStatus } from '@/main/factories/usecases';

export async function toggleStatementPaymentStatusAction(params: {
  statementId: string;
  isPaid: boolean;
}) {
  try {
    await makeRemoteToggleStatementPaymentStatus().toggle(params);
    revalidatePath('/dashboard');
    revalidatePath('/entries');
    revalidatePath(`/statements/${params.statementId}`);
    return { success: true as const };
  } catch (error) {
    console.error('Failed to toggle statement payment status:', error);
    return {
      success: false as const,
      error:
        error instanceof Error ? error.message : 'Erro ao atualizar a fatura',
    };
  }
}
