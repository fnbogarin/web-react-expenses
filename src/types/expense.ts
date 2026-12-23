export type ExpenseCategory = string;

export const expenseCategories: ExpenseCategory[] = [
  "groceries",
  "dining",
  "delivery",
  "fuel",
  "transport",
  "health",
  "services",
  "construction",
  "kiosk",
  "family",
  "debt_payments",
  "fees",
  "other",
];

export interface Expense {
  id: string;
  amount: number;
  currency: string;
  description: string;
  category: ExpenseCategory;
  createdAt: string;
}

export interface ExpenseSummary {
  monthLabel: string;
  totalsByCurrency: Array<{
    currency: string;
    total: number;
  }>;
  totalCount: number;
}

export interface ExpenseFormValues {
  amount: number;
  description: string;
  category: ExpenseCategory;
}

export interface CategoryAnalytics {
  periodLabel: string;
  categories: Array<{
    category: ExpenseCategory;
    currency: string;
    total: number;
    percentage: number;
  }>;
}

export interface CategoryKeywordRule {
  category: ExpenseCategory;
  keywords: string[];
  source: "built-in" | "custom";
}

export interface CategorySettings {
  categories: ExpenseCategory[];
  rules: CategoryKeywordRule[];
}
