import {
  ToggleStatementPaymentStatus,
  ToggleStatementPaymentStatusParams,
  ToggleStatementPaymentStatusResult,
} from '@/domain/usecases';
import { HttpClient } from '@/data/protocols';

export class RemoteToggleStatementPaymentStatus
  implements ToggleStatementPaymentStatus
{
  constructor(
    private readonly url: string,
    private readonly httpClient: HttpClient
  ) {}

  async toggle(
    params: ToggleStatementPaymentStatusParams
  ): Promise<ToggleStatementPaymentStatusResult> {
    const result = await this.httpClient.patch<{
      statementId: string;
      isPaid: boolean;
      paidAt: string | null;
    }>(`${this.url}/${params.statementId}/payment-status`, {
      isPaid: params.isPaid,
    });
    return {
      statementId: result.statementId,
      isPaid: result.isPaid,
      paidAt: result.paidAt ? new Date(result.paidAt) : null,
    };
  }
}
