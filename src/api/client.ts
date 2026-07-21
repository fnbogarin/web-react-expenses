import type {
  CategoryAnalytics,
  CategoryKeywordRule,
  CategorySettings,
  Expense,
  ExpenseFormValues,
  ExpenseSummary,
} from "../types/expense";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/v1";

export interface ExpenseQueryParams {
  search?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

export interface DollarRate {
  value: number;
  sourceUrl: string;
  fetchedAt: string;
}

const buildQueryString = (params: ExpenseQueryParams = {}): string => {
  const query = new URLSearchParams();

  if (params.search) {
    query.set("search", params.search);
  }

  if (params.startDate) {
    query.set("startDate", params.startDate);
  }

  if (params.endDate) {
    query.set("endDate", params.endDate);
  }

  if (params.limit) {
    query.set("limit", String(params.limit));
  }

  const queryString = query.toString();

  return queryString ? `?${queryString}` : "";
};

const requestJson = async <T>(
  path: string,
  options: Pick<RequestInit, "body" | "method"> = {},
): Promise<T> => {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
};

export const listRecentExpenses = (params?: ExpenseQueryParams): Promise<Expense[]> => {
  return requestJson<Expense[]>(`/expenses/recent${buildQueryString({ limit: 100, ...params })}`);
};

export const createExpense = (values: ExpenseFormValues): Promise<Expense> => {
  return requestJson<Expense>("/expenses", {
    method: "POST",
    body: JSON.stringify(values),
  });
};

export const updateExpense = (expenseId: string, values: ExpenseFormValues): Promise<Expense> => {
  return requestJson<Expense>(`/expenses/${expenseId}`, {
    method: "PATCH",
    body: JSON.stringify(values),
  });
};

export const deleteExpense = async (expenseId: string): Promise<void> => {
  await requestJson<unknown>(`/expenses/${expenseId}`, {
    method: "DELETE",
  });
};

export const getCurrentMonthSummary = (params?: ExpenseQueryParams): Promise<ExpenseSummary> => {
  return requestJson<ExpenseSummary>(`/expenses/summary/month${buildQueryString(params)}`);
};

export const getCategoryAnalytics = (params?: ExpenseQueryParams): Promise<CategoryAnalytics> => {
  return requestJson<CategoryAnalytics>(`/expenses/analytics/categories${buildQueryString(params)}`);
};

export const getCategories = (): Promise<CategorySettings> => {
  return requestJson<CategorySettings>("/categories");
};

export const saveCategoryKeywords = (category: string, keywords: string[]): Promise<{
  categories: string[];
  rule: CategoryKeywordRule;
}> => {
  return requestJson<{ categories: string[]; rule: CategoryKeywordRule }>("/categories", {
    method: "POST",
    body: JSON.stringify({ category, keywords }),
  });
};

export const deleteCategoryKeywords = async (category: string): Promise<void> => {
  await requestJson<unknown>(`/categories/${encodeURIComponent(category)}`, {
    method: "DELETE",
  });
};

export const getCriptoDollarRate = (): Promise<DollarRate> => {
  return requestJson<DollarRate>("/dollar/cripto");
};
