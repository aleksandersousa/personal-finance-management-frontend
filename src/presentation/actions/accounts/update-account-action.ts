'use server';

import { revalidatePath } from 'next/cache';
import { UpdateAccountParams } from '@/domain/usecases';
import { getCurrentUser, isRedirectError } from '@/presentation/helpers';
import { makeNextCookiesStorageAdapter } from '@/main/factories/storage/next-cookie-storage-adapter-factory';
import { makeRemoteUpdateAccount } from '@/main/factories/usecases';
import { logoutAction } from '@/presentation/actions/auth/logout-action';

export async function updateAccountAction(params: UpdateAccountParams) {
  try {
    const user = await getCurrentUser(makeNextCookiesStorageAdapter());
    if (!user) {
      await logoutAction();
      return { ok: false as const };
    }
    await makeRemoteUpdateAccount().update(params);
    revalidatePath('/settings');
    return { ok: true as const };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error('Update account error:', error);
    return { ok: false as const };
  }
}
