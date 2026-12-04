'use server';

import { revalidatePath } from 'next/cache';
import { AddAccountParams } from '@/domain/usecases';
import { getCurrentUser, isRedirectError } from '@/presentation/helpers';
import { makeNextCookiesStorageAdapter } from '@/main/factories/storage/next-cookie-storage-adapter-factory';
import { makeRemoteAddAccount } from '@/main/factories/usecases';
import { logoutAction } from '@/presentation/actions/auth/logout-action';

export async function addAccountAction(params: AddAccountParams) {
  try {
    const user = await getCurrentUser(makeNextCookiesStorageAdapter());
    if (!user) {
      await logoutAction();
      return { ok: false as const };
    }
    await makeRemoteAddAccount().add(params);
    revalidatePath('/settings');
    revalidatePath('/dashboard');
    return { ok: true as const };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error('Add account error:', error);
    return { ok: false as const };
  }
}
