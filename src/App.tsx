import { useEffect, useMemo, useState } from "react";

import {
  DashboardFilters,
  type DashboardFilterState,
} from "./components/DashboardFilters";
import { ExpenseEditor } from "./components/ExpenseEditor";
import { ExpensesTable } from "./components/ExpensesTable";
import { SummaryCards } from "./components/SummaryCards";
import { SpendingInsights } from "./components/SpendingInsights";
import { createExpense, deleteExpense, updateExpense } from "./api/client";
import { useExpensesDashboard } from "./api/useExpensesDashboard";
import { useCategories } from "./api/useCategories";
import { useDolarRate } from "./api/useDolarRate";
import type { ExpenseQueryParams } from "./api/client";
import type { Expense, ExpenseFormValues } from "./types/expense";
import "./styles/app.css";

const toDateInputValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const toMonthInputValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
};

const addDays = (date: Date, days: number): Date => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);

  return nextDate;
};

const isValidDate = (date: Date): boolean => {
  return !Number.isNaN(date.getTime());
};

const parseDateInput = (value: string, fallback: Date): Date => {
  const date = new Date(`${value}T00:00:00`);

  return isValidDate(date) ? date : fallback;
};

const getInitialFilters = (): DashboardFilterState => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  return {
    search: "",
    dateMode: "month",
    day: toDateInputValue(today),
    month: toMonthInputValue(today),
    year: String(today.getFullYear()),
    rangeStart: toDateInputValue(startOfMonth),
    rangeEnd: toDateInputValue(today),
  };
};

const getDateRange = (filters: DashboardFilterState): Pick<ExpenseQueryParams, "startDate" | "endDate"> => {
  if (filters.dateMode === "day") {
    const startDate = parseDateInput(filters.day, new Date());

    return {
      startDate: startDate.toISOString(),
      endDate: addDays(startDate, 1).toISOString(),
    };
  }

  if (filters.dateMode === "month") {
    const [year, month] = filters.month.split("-").map(Number);
    const fallbackDate = new Date();
    const startDate = Number.isInteger(year) && Number.isInteger(month)
      ? new Date(year, month - 1, 1)
      : new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1);
    const endDate = new Date(year, month, 1);

    return {
      startDate: startDate.toISOString(),
      endDate: (isValidDate(endDate) ? endDate : new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1)).toISOString(),
    };
  }

  if (filters.dateMode === "year") {
    const year = Number(filters.year);
    const safeYear = Number.isInteger(year) ? year : new Date().getFullYear();

    return {
      startDate: new Date(safeYear, 0, 1).toISOString(),
      endDate: new Date(safeYear + 1, 0, 1).toISOString(),
    };
  }

  const today = new Date();
  const startDate = parseDateInput(filters.rangeStart, new Date(today.getFullYear(), today.getMonth(), 1));
  const endDate = parseDateInput(filters.rangeEnd, today);

  return {
    startDate: startDate.toISOString(),
    endDate: addDays(endDate, 1).toISOString(),
  };
};

export const App = () => {
  const [filters, setFilters] = useState(getInitialFilters);
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [savingExpense, setSavingExpense] = useState(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState<string | null>(null);
  const [mutationNotice, setMutationNotice] = useState<string | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [filters.search]);

  const queryParams = useMemo<ExpenseQueryParams>(
    () => ({
      ...getDateRange(filters),
      search: debouncedSearch.trim() || undefined,
    }),
    [
      debouncedSearch,
      filters.dateMode,
      filters.day,
      filters.month,
      filters.year,
      filters.rangeStart,
      filters.rangeEnd,
    ],
  );
  const {
    addLocalExpense,
    deleteLocalExpense,
    expenses,
    reload,
    summary,
    isLoading,
    error,
    updateLocalExpense,
    usingMockData,
  } = useExpensesDashboard(queryParams);
  const dolarRate = useDolarRate();
  const categories = useCategories();

  const saveNewExpense = async (values: ExpenseFormValues): Promise<void> => {
    setSavingExpense(true);
    setMutationNotice(null);

    try {
      await createExpense(values);
      reload();
      setIsAddingExpense(false);
    } catch {
      addLocalExpense(values);
      setIsAddingExpense(false);
      setMutationNotice("Saved locally. The CRUD API is not available yet.");
    } finally {
      setSavingExpense(false);
    }
  };

  const saveExistingExpense = async (expense: Expense, values: ExpenseFormValues): Promise<void> => {
    setSavingExpense(true);
    setMutationNotice(null);

    try {
      await updateExpense(expense.id, values);
      reload();
    } catch {
      updateLocalExpense(expense.id, values);
      setMutationNotice("Saved locally. The CRUD API is not available yet.");
    } finally {
      setSavingExpense(false);
    }
  };

  const removeExpense = async (expense: Expense): Promise<void> => {
    const confirmed = window.confirm(`Delete "${expense.description}"?`);

    if (!confirmed) {
      return;
    }

    setDeletingExpenseId(expense.id);
    setMutationNotice(null);

    try {
      await deleteExpense(expense.id);
      reload();
    } catch {
      deleteLocalExpense(expense.id);
      setMutationNotice("Deleted locally. The CRUD API is not available yet.");
    } finally {
      setDeletingExpenseId(null);
    }
  };

  return (
    <main className="app-frame">
      <aside className="app-sidebar" aria-label="Primary navigation">
        <div className="brand-block">
          <strong>Expense Bot</strong>
          <span>Personal finances</span>
        </div>

        <nav className="sidebar-nav">
          <a className="sidebar-link sidebar-link-active" href={`${import.meta.env.BASE_URL}`}>
            Expenses
          </a>
          <a className="sidebar-link" href={`${import.meta.env.BASE_URL}analytics`}>
            Analytics
          </a>
          <a className="sidebar-link" href={`${import.meta.env.BASE_URL}categories`}>
            Categories &amp; rules
          </a>
        </nav>

        <div className="sidebar-connection">
          <strong>{usingMockData ? "API unavailable" : "API connected"}</strong>
          <span>{usingMockData ? "Fallback data" : "Live data"}</span>
        </div>
      </aside>

      <section className="app-content">
      <header className="app-header">
        <div>
          <p className="eyebrow">Monthly overview</p>
          <h1>Expenses</h1>
          <p className="page-subtitle">Review and manage your monthly spending</p>
        </div>
        <button className="primary-button header-add-button" type="button" onClick={() => setIsAddingExpense(true)}>
          Add expense
        </button>
      </header>

      {isLoading ? (
        <section className="empty-state">Loading expenses...</section>
      ) : (
        <>
          {error ? (
            <section className="notice" role="status">
              API unavailable. Showing local mock data.
            </section>
          ) : null}

          {mutationNotice ? (
            <section className="notice" role="status">
              {mutationNotice}
            </section>
          ) : null}

          <DashboardFilters filters={filters} onChange={setFilters} showSearch={false} />
          <SummaryCards summary={summary} dolarRate={dolarRate} />
          <div className="dashboard-workspace">
            <ExpensesTable
              categories={categories.categories}
              deletingExpenseId={deletingExpenseId}
              expenses={expenses}
              isSaving={savingExpense}
              search={filters.search}
              onSearchChange={(search) => setFilters((currentFilters) => ({ ...currentFilters, search }))}
              onDelete={(expense) => {
                void removeExpense(expense);
              }}
              onSaveEdit={saveExistingExpense}
            />
            <SpendingInsights expenses={expenses} dolarRate={dolarRate.value} />
          </div>

          {isAddingExpense ? (
            <div className="modal-backdrop" role="presentation" onMouseDown={() => setIsAddingExpense(false)}>
              <div
                aria-labelledby="expense-editor-title"
                aria-modal="true"
                className="modal-panel"
                role="dialog"
                onMouseDown={(event) => event.stopPropagation()}
              >
              <ExpenseEditor
                categories={categories.categories}
                expense={null}
                isSaving={savingExpense}
                onCancel={() => setIsAddingExpense(false)}
                onSave={saveNewExpense}
              />
              </div>
            </div>
          ) : null}
        </>
      )}
      </section>
    </main>
  );
};
