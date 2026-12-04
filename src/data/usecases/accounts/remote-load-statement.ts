import { StatementModel } from '@/domain/models';
import { LoadStatement } from '@/domain/usecases';
import { HttpClient } from '@/data/protocols';

export class RemoteLoadStatement implements LoadStatement {
  constructor(
    private readonly url: string,
    private readonly httpClient: HttpClient
  ) {}

  async load(id: string): Promise<StatementModel> {
    const statement = await this.httpClient.get<StatementModel>(
      `${this.url}/${id}`
    );
    return {
      ...statement,
      periodStart: new Date(statement.periodStart),
      periodEnd: new Date(statement.periodEnd),
      dueDate: new Date(statement.dueDate),
      paidAt: statement.paidAt ? new Date(statement.paidAt) : null,
      createdAt: new Date(statement.createdAt),
      updatedAt: new Date(statement.updatedAt),
      entries: statement.entries.map(entry => ({
        ...entry,
        issueDate: new Date(entry.issueDate),
      })),
    };
  }
}
