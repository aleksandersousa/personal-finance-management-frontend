'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser, isRedirectError } from '@/presentation/helpers';
import { makeNextCookiesStorageAdapter } from '@/main/factories/storage/next-cookie-storage-adapter-factory';
import { makeRemoteDeleteAccount } from '@/main/factories/usecases';
import { logoutAction } from '@/presentation/actions/auth/logout-action';

const httpMessage = (error: unknown) => {
  if (error && typeof error === 'object' && 'body' in error) {
    const body = (error as { body?: { message?: unknown } }).body;
    if (typeof body?.message === 'string') return body.message;
  }
  return error instanceof Error ? error.message : '';
};

export async function deleteAccountAction(id: string) {
  try {
    const user = await getCurrentUser(makeNextCookiesStorageAdapter());
    if (!user) {
      await logoutAction();
      return { ok: false as const, error: 'failed' as const };
    }
    await makeRemoteDeleteAccount().delete(id);
    revalidatePath('/settings');
    return { ok: true as const };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error('Delete account error:', error);
    const message = httpMessage(error).toLowerCase();
    if (message.includes('existing purchases')) {
      return { ok: false as const, error: 'has_purchases' as const };
    }
    return { ok: false as const, error: 'failed' as const };
  }
}
