import { RemoteDeleteAccount } from '@/data/usecases';
import { DeleteAccount } from '@/domain/usecases';
import { makeAuthorizedServerHttpClient } from '@/main/factories/decorators';
import { makeApiUrl } from '@/main/factories';

export const makeRemoteDeleteAccount = (): DeleteAccount =>
  new RemoteDeleteAccount(
    makeApiUrl('/accounts'),
    makeAuthorizedServerHttpClient()
  );
