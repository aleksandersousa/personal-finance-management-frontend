export interface DeleteAccount {
  delete(id: string): Promise<{ deletedAt: Date }>;
}
