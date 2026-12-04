'use server';

import { StatementModel } from '@/domain/models';
import { getCurrentUser, isRedirectError } from '@/presentation/helpers';
import { makeNextCookiesStorageAdapter } from '@/main/factories/storage/next-cookie-storage-adapter-factory';
import { makeRemoteLoadStatement } from '@/main/factories/usecases';
import { logoutAction } from '@/presentation/actions/auth/logout-action';

export async function loadStatementAction(
  id: string
): Promise<StatementModel | null> {
  try {
    const user = await getCurrentUser(makeNextCookiesStorageAdapter());
    if (!user) {
      await logoutAction();
      return null;
    }
    return makeRemoteLoadStatement().load(id);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error('Load statement error:', error);
    return null;
  }
}
