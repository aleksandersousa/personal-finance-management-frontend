import { RemoteAddAccount } from '@/data/usecases';
import { AddAccount } from '@/domain/usecases';
import { makeAuthorizedServerHttpClient } from '@/main/factories/decorators';
import { makeApiUrl } from '@/main/factories';

export const makeRemoteAddAccount = (): AddAccount =>
  new RemoteAddAccount(
    makeApiUrl('/accounts'),
    makeAuthorizedServerHttpClient()
  );
