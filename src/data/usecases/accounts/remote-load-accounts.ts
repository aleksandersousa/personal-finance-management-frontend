import { AccountModel } from '@/domain/models';
import { LoadAccounts } from '@/domain/usecases';
import { HttpClient } from '@/data/protocols';

export class RemoteLoadAccounts implements LoadAccounts {
  constructor(
    private readonly url: string,
    private readonly httpClient: HttpClient
  ) {}

  async load(): Promise<AccountModel[]> {
    const response = await this.httpClient.get<AccountModel[]>(this.url);
    return response.map(account => ({
      ...account,
      createdAt: new Date(account.createdAt),
      updatedAt: new Date(account.updatedAt),
    }));
  }
}
