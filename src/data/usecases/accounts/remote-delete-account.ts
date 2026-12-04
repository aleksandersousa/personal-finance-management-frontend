import { DeleteAccount } from '@/domain/usecases';
import { HttpClient } from '@/data/protocols';

export class RemoteDeleteAccount implements DeleteAccount {
  constructor(
    private readonly url: string,
    private readonly httpClient: HttpClient
  ) {}

  async delete(id: string): Promise<{ deletedAt: Date }> {
    const result = await this.httpClient.delete<{ deletedAt: Date | string }>(
      `${this.url}/${id}`
    );
    return { deletedAt: new Date(result.deletedAt) };
  }
}
