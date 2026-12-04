import { StatementModel } from '@/domain/models';

export interface LoadStatement {
  load(id: string): Promise<StatementModel>;
}
