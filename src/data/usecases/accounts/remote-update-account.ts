import { AccountModel } from '@/domain/models';
import { UpdateAccount, UpdateAccountParams } from '@/domain/usecases';
import { HttpClient } from '@/data/protocols';

export class RemoteUpdateAccount implements UpdateAccount {
  constructor(
    private readonly url: string,
    private readonly httpClient: HttpClient
  ) {}

  async update(params: UpdateAccountParams): Promise<AccountModel> {
    const { id, ...body } = params;
    const account = await this.httpClient.put<AccountModel>(
      `${this.url}/${id}`,
      body
    );
    return {
      ...account,
      createdAt: new Date(account.createdAt),
      updatedAt: new Date(account.updatedAt),
    };
  }
}
