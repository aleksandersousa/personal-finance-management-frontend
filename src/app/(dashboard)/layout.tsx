import { AppShell } from '@/presentation/components/client/app-shell';
import { getMonthlySummary } from '@/presentation/actions/dashboard/cached-loaders';
import {
  buildAlerts,
  buildUnpaidBills,
  getCurrentMonth,
  getCurrentUser,
  isRedirectError,
} from '@/presentation/helpers';
import { makeNextCookiesStorageAdapter } from '@/main/factories/storage/next-cookie-storage-adapter-factory';

const loadAttentionCount = async () => {
  try {
    const summary = await getMonthlySummary(getCurrentMonth());
    return buildAlerts(buildUnpaidBills(summary)).attentionCount;
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return 0;
  }
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, attentionCount] = await Promise.all([
    getCurrentUser(makeNextCookiesStorageAdapter()).catch(() => null),
    loadAttentionCount(),
  ]);

  return (
    <AppShell user={user} attentionCount={attentionCount}>
      {children}
    </AppShell>
  );
}
