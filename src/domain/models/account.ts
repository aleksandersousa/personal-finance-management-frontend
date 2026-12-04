export type AccountType = 'CREDIT_CARD';

export interface AccountModel {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  closingDay: number;
  dueDay: number;
  createdAt: Date;
  updatedAt: Date;
}
