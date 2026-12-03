import { SettingsPanel } from '@/presentation/components/client/settings-panel';
import { PageHeader } from '@/presentation/components/ui/page-header';
import { getCurrentUser } from '@/presentation/helpers';
import { makeNextCookiesStorageAdapter } from '@/main/factories/storage/next-cookie-storage-adapter-factory';

export const metadata = {
  title: 'Configurações · Finanças',
};

export default async function SettingsPage() {
  const user = await getCurrentUser(makeNextCookiesStorageAdapter()).catch(
    () => null
  );

  return (
    <div className='mx-auto max-w-2xl'>
      <PageHeader title='Configurações' />
      <SettingsPanel user={user} />
    </div>
  );
}
