export interface CategoryBreakdownResultModel {
  /** Top categories for compact widgets (e.g. top 3) */
  items: CategoryBreakdownItemModel[];
  /** All categories with amounts for the month (full list) */
  allItems?: CategoryBreakdownItemModel[];
  incomeTotal: number;
  expenseTotal: number;
}

export interface AccumulatedSummaryDataModel {
  totalIncome: number;
  totalPaidExpenses: number;
  previousMonthsUnpaidExpenses: number;
  realBalance: number;
}

export interface OpenExpenseItemModel {
  id: string;
  description: string;
  amount: number;
  dueDate: string | Date;
  categoryName: string | null;
  recurrenceId: string | null;
  kind?: 'entry' | 'statement';
}

export interface OpenExpensesModel {
  currentMonth: OpenExpenseItemModel[];
  overdue: OpenExpenseItemModel[];
  paid?: OpenExpenseItemModel[];
}

export interface MonthlySummaryModel {
  month: string; // YYYY-MM
  summary: MonthlySummaryDataModel;
  accumulated: AccumulatedSummaryDataModel;
  openExpenses: OpenExpensesModel;
  categoryBreakdown?: CategoryBreakdownResultModel;
  comparisonWithPrevious: PreviousMonthComparisonModel;
}

export interface MonthlySummaryDataModel {
  totalIncome: number; // em centavos
  totalPendingIncome: number; // em centavos
  totalExpenses: number; // em centavos (paid expenses only)
  totalPaidExpenses: number; // em centavos
  totalUnpaidExpenses: number; // em centavos
  balance: number; // em centavos
  fixedIncome: number; // em centavos
  dynamicIncome: number; // em centavos
  fixedExpenses: number; // em centavos (paid fixed expenses only)
  dynamicExpenses: number; // em centavos (paid dynamic expenses only)
  fixedPaidExpenses: number; // em centavos
  fixedUnpaidExpenses: number; // em centavos
  dynamicPaidExpenses: number; // em centavos
  dynamicUnpaidExpenses: number; // em centavos
  entriesCount: {
    total: number;
    income: number;
    expenses: number;
  };
}

export interface CategoryBreakdownItemModel {
  categoryId: string;
  categoryName: string;
  type: 'INCOME' | 'EXPENSE';
  total: number; // em centavos (paid expenses only for expenses)
  count: number;
  unpaidAmount: number; // em centavos (only for expenses)
}

export interface PreviousMonthComparisonModel {
  incomeChange: number; // valor absoluto
  expenseChange: number; // valor absoluto
  balanceChange: number; // valor absoluto
  percentageChanges: {
    income: number;
    expense: number;
    balance: number;
  };
}
