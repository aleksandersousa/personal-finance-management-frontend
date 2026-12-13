export interface EntryModel {
  id: string;
  recurrenceId: string | null;
  userId: string;
  categoryId: string | null;
  description: string;
  amount: number;
  issueDate: Date;
  dueDate: Date;
  isPaid: boolean;
  entryType?: 'INCOME' | 'EXPENSE';
  categoryName?: string | null;
  statementId?: string | null;
  accountId?: string | null;
  accountName?: string | null;
  isFromPreviousMonth?: boolean;
  installmentGroupId?: string | null;
  installmentNumber?: number | null;
  installmentCount?: number | null;
  createdAt: Date;
  updatedAt: Date;
}
