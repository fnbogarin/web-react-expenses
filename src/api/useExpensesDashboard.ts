import { useCallback, useEffect, useState } from "react";

import { getCurrentMonthSummary, listRecentExpenses } from "./client";
import { mockExpenses, mockSummary } from "./mockData";
import type { Expense, ExpenseFormValues, ExpenseSummary } from "../types/expense";
import type { ExpenseQueryParams } from "./client";

interface DashboardState {
  expenses: Expense[];
  summary: ExpenseSummary;
  isLoading: boolean;
  error: string | null;
  usingMockData: boolean;
}

interface ExpensesDashboard extends DashboardState {
  addLocalExpense: (values: ExpenseFormValues) => void;
  updateLocalExpense: (expenseId: string, values: ExpenseFormValues) => void;
  deleteLocalExpense: (expenseId: string) => void;
  reload: () => void;
}

const matchesSearch = (expense: Expense, search?: string): boolean => {
  if (!search) {
    return true;
  }

  const normalizedSearch = search.toLowerCase();

  return [expense.description, expense.category, String(expense.amount)].some((value) =>
    value.toLowerCase().includes(normalizedSearch),
  );
};

const isInsideRange = (expense: Expense, startDate?: string, endDate?: string): boolean => {
  const expenseDate = new Date(expense.createdAt);

  return (!startDate || expenseDate >= new Date(startDate)) && (!endDate || expenseDate < new Date(endDate));
};

const sortExpenses = (expenses: Expense[]): Expense[] => {
  return [...expenses].sort(
    (firstExpense, secondExpense) =>
      new Date(secondExpense.createdAt).getTime() - new Date(firstExpense.createdAt).getTime(),
  );
};

const getSummaryForExpenses = (
  expenses: Expense[],
  previousSummary: ExpenseSummary,
): ExpenseSummary => {
  const totalsByCurrency = expenses.reduce<ExpenseSummary["totalsByCurrency"]>((totals, expense) => {
    const existingTotal = totals.find((total) => total.currency === expense.currency);

    if (existingTotal) {
      existingTotal.total += expense.amount;
      return totals;
    }

    return [...totals, { currency: expense.currency, total: expense.amount }];
  }, []);

  return {
    ...previousSummary,
    totalsByCurrency,
    totalCount: expenses.length,
  };
};

const getMockDashboard = (params: ExpenseQueryParams): Pick<DashboardState, "expenses" | "summary"> => {
  const expenses = mockExpenses.filter(
    (expense) =>
      matchesSearch(expense, params.search) && isInsideRange(expense, params.startDate, params.endDate),
  );

  return {
    expenses: sortExpenses(expenses),
    summary: getSummaryForExpenses(expenses, mockSummary),
  };
};

export const useExpensesDashboard = (params: ExpenseQueryParams): ExpensesDashboard => {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<DashboardState>({
    expenses: [],
    summary: mockSummary,
    isLoading: true,
    error: null,
    usingMockData: false,
  });

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async (): Promise<void> => {
      try {
        const [expenses, summary] = await Promise.all([
          listRecentExpenses(params),
          getCurrentMonthSummary(params),
        ]);

        if (!isMounted) {
          return;
        }

        setState({
          expenses,
          summary,
          isLoading: false,
          error: null,
          usingMockData: false,
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        const mockDashboard = getMockDashboard(params);

        setState({
          expenses: mockDashboard.expenses,
          summary: mockDashboard.summary,
          isLoading: false,
          error: error instanceof Error ? error.message : "Unknown API error",
          usingMockData: true,
        });
      }
    };

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [params, reloadKey]);

  const addLocalExpense = useCallback(
    (values: ExpenseFormValues) => {
      const expense: Expense = {
        id: `local-${Date.now()}`,
        amount: values.amount,
        currency: "ARS",
        description: values.description,
        category: values.category,
        createdAt: new Date().toISOString(),
      };

      setState((currentState) => {
        const nextExpenses = sortExpenses([expense, ...currentState.expenses]);

        return {
          ...currentState,
          expenses: nextExpenses,
          summary: getSummaryForExpenses(nextExpenses, currentState.summary),
          usingMockData: true,
        };
      });
    },
    [],
  );

  const updateLocalExpense = useCallback(
    (expenseId: string, values: ExpenseFormValues) => {
      setState((currentState) => {
        const nextExpenses = currentState.expenses.map((expense) =>
          expense.id === expenseId
            ? {
                ...expense,
                amount: values.amount,
                description: values.description,
                category: values.category,
              }
            : expense,
        );

        return {
          ...currentState,
          expenses: nextExpenses,
          summary: getSummaryForExpenses(nextExpenses, currentState.summary),
          usingMockData: true,
        };
      });
    },
    [],
  );

  const deleteLocalExpense = useCallback(
    (expenseId: string) => {
      setState((currentState) => {
        const nextExpenses = currentState.expenses.filter((expense) => expense.id !== expenseId);

        return {
          ...currentState,
          expenses: nextExpenses,
          summary: getSummaryForExpenses(nextExpenses, currentState.summary),
          usingMockData: true,
        };
      });
    },
    [],
  );

  const reload = useCallback(() => {
    setReloadKey((currentReloadKey) => currentReloadKey + 1);
  }, []);

  return {
    ...state,
    addLocalExpense,
    updateLocalExpense,
    deleteLocalExpense,
    reload,
  };
};
