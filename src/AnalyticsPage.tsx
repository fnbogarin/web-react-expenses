import { useMemo, useState } from "react";

import { useCategoryAnalytics } from "./api/useCategoryAnalytics";
import { CategoryCharts } from "./components/CategoryCharts";
import {
  DashboardFilters,
  type DashboardFilterState,
} from "./components/DashboardFilters";
import type { ExpenseQueryParams } from "./api/client";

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

const isValidDate = (date: Date): boolean => !Number.isNaN(date.getTime());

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

export const AnalyticsPage = () => {
  const [filters, setFilters] = useState(getInitialFilters);
  const query = useMemo<ExpenseQueryParams>(() => getDateRange(filters), [
    filters.dateMode,
    filters.day,
    filters.month,
    filters.year,
    filters.rangeStart,
    filters.rangeEnd,
  ]);
  const { analytics, error, isLoading } = useCategoryAnalytics(query);

  return (
    <main className="app-frame">
      <aside className="app-sidebar" aria-label="Primary navigation">
        <div className="brand-block">
          <strong>Expense Bot</strong>
          <span>Personal finances</span>
        </div>
        <nav className="sidebar-nav">
          <a className="sidebar-link" href={`${import.meta.env.BASE_URL}`}>Expenses</a>
          <a className="sidebar-link sidebar-link-active" href={`${import.meta.env.BASE_URL}analytics`}>Analytics</a>
          <a className="sidebar-link" href={`${import.meta.env.BASE_URL}categories`}>Categories &amp; rules</a>
        </nav>
        <div className="sidebar-connection">
          <strong>{error ? "API unavailable" : "API connected"}</strong>
          <span>{error ? "Check the connection" : "Live data"}</span>
        </div>
      </aside>

      <section className="app-content analytics-page">
      <header className="app-header">
        <div>
          <p className="eyebrow">Spending overview</p>
          <h1>Analytics</h1>
          <p className="page-subtitle">Understand where your money is going</p>
        </div>
        <a className="ghost-button" href={import.meta.env.BASE_URL}>Back to expenses</a>
      </header>

      <DashboardFilters
        className="analytics-filters"
        filters={filters}
        showSearch={false}
        onChange={setFilters}
      />

      {isLoading ? <section className="empty-state">Loading analytics...</section> : null}
      {error ? <section className="notice" role="status">{error}</section> : null}
      {analytics && analytics.categories.length > 0 ? <CategoryCharts analytics={analytics} /> : null}
      {analytics && analytics.categories.length === 0 ? <section className="empty-state">No expenses in this date range.</section> : null}
      </section>
    </main>
  );
};
