import { AccountModel } from '@/domain/models';

export type AddAccountParams = {
  name: string;
  closingDay: number;
  dueDay: number;
};

export interface AddAccount {
  add(params: AddAccountParams): Promise<AccountModel>;
}
