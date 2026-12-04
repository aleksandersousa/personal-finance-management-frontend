import { RemoteToggleStatementPaymentStatus } from '@/data/usecases';
import { ToggleStatementPaymentStatus } from '@/domain/usecases';
import { makeAuthorizedServerHttpClient } from '@/main/factories/decorators';
import { makeApiUrl } from '@/main/factories';

export const makeRemoteToggleStatementPaymentStatus =
  (): ToggleStatementPaymentStatus =>
    new RemoteToggleStatementPaymentStatus(
      makeApiUrl('/statements'),
      makeAuthorizedServerHttpClient()
    );
