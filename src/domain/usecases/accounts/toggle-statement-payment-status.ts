export type ToggleStatementPaymentStatusParams = {
  statementId: string;
  isPaid: boolean;
};

export type ToggleStatementPaymentStatusResult = {
  statementId: string;
  isPaid: boolean;
  paidAt: Date | null;
};

export interface ToggleStatementPaymentStatus {
  toggle(
    params: ToggleStatementPaymentStatusParams
  ): Promise<ToggleStatementPaymentStatusResult>;
}
