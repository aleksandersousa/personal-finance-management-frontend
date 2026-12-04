import { RemoteLoadStatement } from '@/data/usecases';
import { LoadStatement } from '@/domain/usecases';
import { makeAuthorizedServerHttpClient } from '@/main/factories/decorators';
import { makeApiUrl } from '@/main/factories';

export const makeRemoteLoadStatement = (): LoadStatement =>
  new RemoteLoadStatement(
    makeApiUrl('/statements'),
    makeAuthorizedServerHttpClient()
  );
