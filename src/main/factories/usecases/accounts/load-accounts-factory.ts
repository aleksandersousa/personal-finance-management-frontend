import { RemoteLoadAccounts } from '@/data/usecases';
import { LoadAccounts } from '@/domain/usecases';
import { makeAuthorizedServerHttpClient } from '@/main/factories/decorators';
import { makeApiUrl } from '@/main/factories';

export const makeRemoteLoadAccounts = (): LoadAccounts =>
  new RemoteLoadAccounts(
    makeApiUrl('/accounts'),
    makeAuthorizedServerHttpClient()
  );
