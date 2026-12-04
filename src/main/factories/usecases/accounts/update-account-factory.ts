import { RemoteUpdateAccount } from '@/data/usecases';
import { UpdateAccount } from '@/domain/usecases';
import { makeAuthorizedServerHttpClient } from '@/main/factories/decorators';
import { makeApiUrl } from '@/main/factories';

export const makeRemoteUpdateAccount = (): UpdateAccount =>
  new RemoteUpdateAccount(
    makeApiUrl('/accounts'),
    makeAuthorizedServerHttpClient()
  );
