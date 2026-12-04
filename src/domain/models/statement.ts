export type StatementStatus = 'OPEN' | 'PAID';

export interface StatementPurchaseModel {
  id: string;
  description: string;
  amount: number;
  issueDate: Date;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
}

export interface StatementModel {
  id: string;
  accountId: string;
  accountName?: string;
  userId: string;
  periodStart: Date;
  periodEnd: Date;
  dueDate: Date;
  status: StatementStatus;
  paidAt: Date | null;
  amount: number;
  entries: StatementPurchaseModel[];
  createdAt: Date;
  updatedAt: Date;
}
