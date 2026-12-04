'use server';

import { AccountModel } from '@/domain/models';
import { getCurrentUser, isRedirectError } from '@/presentation/helpers';
import { makeNextCookiesStorageAdapter } from '@/main/factories/storage/next-cookie-storage-adapter-factory';
import { makeRemoteLoadAccounts } from '@/main/factories/usecases';
import { logoutAction } from '@/presentation/actions/auth/logout-action';

export async function loadAccountsAction(): Promise<AccountModel[]> {
  try {
    const user = await getCurrentUser(makeNextCookiesStorageAdapter());
    if (!user) {
      await logoutAction();
      return [];
    }
    return makeRemoteLoadAccounts().load();
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error('Load accounts error:', error);
    return [];
  }
}
