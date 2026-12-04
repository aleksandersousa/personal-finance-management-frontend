import { AccountModel } from '@/domain/models';

export type UpdateAccountParams = {
  id: string;
  name?: string;
  closingDay?: number;
  dueDay?: number;
};

export interface UpdateAccount {
  update(params: UpdateAccountParams): Promise<AccountModel>;
}
