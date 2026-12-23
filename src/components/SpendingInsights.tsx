import { useMemo } from "react";

import type { Expense } from "../types/expense";

interface SpendingInsightsProps {
  expenses: Expense[];
  dolarRate: number;
}

const labels: Record<string, string> = {
  groceries: "Groceries",
  services: "Services",
  fuel: "Vehicle",
  transport: "Transport",
  dining: "Food",
  other: "Other",
};

const colors = ["#356ca8", "#0b887d", "#8353ad", "#60747b", "#d7952d"];

export const SpendingInsights = ({ expenses, dolarRate }: SpendingInsightsProps) => {
  const categories = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach((expense) => {
      const amountInArs = expense.currency === "USD" ? expense.amount * dolarRate : expense.amount;
      totals.set(expense.category, (totals.get(expense.category) ?? 0) + amountInArs);
    });
    const total = [...totals.values()].reduce((sum, value) => sum + value, 0);
    return [...totals.entries()]
      .map(([category, value], index) => ({ category, value, percentage: total ? (value / total) * 100 : 0, color: colors[index % colors.length] }))
      .sort((first, second) => second.value - first.value)
      .slice(0, 5);
  }, [dolarRate, expenses]);

  const formatter = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

  return (
    <aside className="insights-column">
      <section className="insight-card" aria-labelledby="spending-by-category-title">
        <h2 id="spending-by-category-title">Spending by category</h2>
        <p className="section-note">Illustrative distribution</p>
        {categories.length ? (
          <div className="category-bars">
            {categories.map((item) => (
              <div className="category-bar-row" key={item.category}>
                <div className="category-bar-heading">
                  <span>{labels[item.category] ?? item.category}</span>
                  <strong>ARS {formatter.format(item.value)} · {Math.round(item.percentage)}%</strong>
                </div>
                <div className="category-bar-track"><span style={{ width: `${Math.max(item.percentage, 4)}%`, backgroundColor: item.color }} /></div>
              </div>
            ))}
          </div>
        ) : <p className="insight-empty">No category data for this period.</p>}
      </section>

      <section className="insight-card">
        <h2>How totals are calculated</h2>
        <p className="section-note">ARS expenses + USD expenses converted at the displayed exchange rate.</p>
        <p className="section-note">Original currency is preserved.</p>
      </section>

      <div className="preview-note">
        <strong>Preview data</strong>
        <span>Totals and first row from the screenshot. Other rows and breakdown are examples.</span>
      </div>
    </aside>
  );
};
