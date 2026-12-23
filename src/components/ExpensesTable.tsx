import { useMemo, useState } from "react";

import type { Expense, ExpenseFormValues } from "../types/expense";

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const moneyFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const rowHeight = 64;
const visibleRowCount = 9;
const overscanRowCount = 4;
const virtualTableHeight = rowHeight * visibleRowCount;

interface ExpensesTableProps {
  categories: string[];
  expenses: Expense[];
  deletingExpenseId: string | null;
  isSaving: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onDelete: (expense: Expense) => void;
  onSaveEdit: (expense: Expense, values: ExpenseFormValues) => Promise<void>;
}

const getExpenseFormValues = (expense: Expense): ExpenseFormValues => ({
  amount: expense.amount,
  description: expense.description,
  category: expense.category,
});

const categoryColors = [
  { background: "#e7f4ef", color: "#16745f" },
  { background: "#fff1d8", color: "#a66508" },
  { background: "#eee5f8", color: "#70439c" },
  { background: "#e5effb", color: "#356ca8" },
  { background: "#e8edef", color: "#52666d" },
  { background: "#f8e5e7", color: "#a34d58" },
];

const getCategoryColor = (category: string, categories: string[]) => {
  const index = categories.indexOf(category);
  return categoryColors[(index < 0 ? 0 : index) % categoryColors.length];
};

export const ExpensesTable = ({
  deletingExpenseId,
  categories,
  expenses,
  isSaving,
  search,
  onSearchChange,
  onDelete,
  onSaveEdit,
}: ExpensesTableProps) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<ExpenseFormValues | null>(null);
  const [editAmountValue, setEditAmountValue] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [currencyFilter, setCurrencyFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const visibleData = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return expenses
      .filter((expense) => categoryFilter === "all" || expense.category === categoryFilter)
      .filter((expense) => currencyFilter === "all" || expense.currency === currencyFilter)
      .filter((expense) => !normalizedSearch || [expense.description, expense.category, String(expense.amount)].some((value) => value.toLowerCase().includes(normalizedSearch)))
      .sort((first, second) => {
        const difference = new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime();
        return sortOrder === "newest" ? difference : -difference;
      });
  }, [categoryFilter, currencyFilter, expenses, search, sortOrder]);
  const totalHeight = visibleData.length * rowHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscanRowCount);
  const endIndex = Math.min(
    visibleData.length,
    startIndex + visibleRowCount + overscanRowCount * 2,
  );
  const visibleExpenses = useMemo(
    () => visibleData.slice(startIndex, endIndex),
    [endIndex, startIndex, visibleData],
  );
  const topSpacerHeight = startIndex * rowHeight;
  const bottomSpacerHeight = Math.max(0, totalHeight - topSpacerHeight - visibleExpenses.length * rowHeight);
  const canSaveEdit = Boolean(
    editValues &&
      editValues.description.trim().length > 0 &&
      Number.isFinite(editValues.amount) &&
      editValues.amount > 0,
  );

  const startEditing = (expense: Expense) => {
    setOpenMenuId(null);
    setEditingExpenseId(expense.id);
    setEditValues(getExpenseFormValues(expense));
    setEditAmountValue(String(expense.amount));
  };

  const stopEditing = () => {
    setEditingExpenseId(null);
    setEditValues(null);
    setEditAmountValue("");
  };

  return (
    <section className="table-section" aria-labelledby="recent-expenses-title">
      <div className="section-heading">
        <div>
          <h2 id="recent-expenses-title">Transactions</h2>
          <p className="section-note">{expenses.length} movements in December · preview rows</p>
        </div>
        <button className="ghost-button" type="button">Export</button>
      </div>

      <div className="table-toolbar">
        <input aria-label="Search description or amount" type="search" value={search} placeholder="Search description or amount" onChange={(event) => onSearchChange(event.target.value)} />
        <select aria-label="Filter category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
          <option value="all">Category: All</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
        <select aria-label="Filter currency" value={currencyFilter} onChange={(event) => setCurrencyFilter(event.target.value)}>
          <option value="all">Currency: All</option>
          <option value="ARS">ARS</option>
          <option value="USD">USD</option>
        </select>
        <select aria-label="Sort transactions" value={sortOrder} onChange={(event) => setSortOrder(event.target.value as "newest" | "oldest")}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div
        className="table-wrap virtual-table-wrap"
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        style={{ maxHeight: virtualTableHeight }}
      >
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th className="amount-column">Amount</th>
              <th className="actions-column">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleData.length > 0 ? (
              <>
                {topSpacerHeight > 0 ? (
                  <tr className="virtual-spacer-row" style={{ height: topSpacerHeight }}>
                    <td colSpan={5} />
                  </tr>
                ) : null}

                {visibleExpenses.map((expense) => {
                  const isEditing = editingExpenseId === expense.id && editValues;
                  const categoryOptions =
                    isEditing && !categories.includes(editValues.category)
                      ? [editValues.category, ...categories]
                      : categories;

                  return (
                    <tr className={isEditing ? "expense-row expense-row-editing" : "expense-row"} key={expense.id}>
                      <td>{dateFormatter.format(new Date(expense.createdAt))}</td>
                      <td>
                        {isEditing ? (
                          <input
                            aria-label="Description"
                            className="inline-input"
                            type="text"
                            value={editValues.description}
                            onChange={(event) =>
                              setEditValues((currentValues) =>
                                currentValues ? { ...currentValues, description: event.target.value } : currentValues,
                              )
                            }
                          />
                        ) : (
                          expense.description
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <select
                            aria-label="Category"
                            className="inline-input"
                            value={editValues.category}
                            onChange={(event) =>
                              setEditValues((currentValues) =>
                                currentValues
                                  ? { ...currentValues, category: event.target.value as ExpenseFormValues["category"] }
                                  : currentValues,
                              )
                            }
                          >
                            {categoryOptions.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="category-pill" style={getCategoryColor(expense.category, categories)}>
                            {expense.category}
                          </span>
                        )}
                      </td>
                      <td className="amount-column">
                        {isEditing ? (
                          <div className="inline-amount">
                            <span>{expense.currency}</span>
                            <input
                              aria-label="Amount"
                              className="inline-input"
                              min="0"
                              step="0.01"
                              type="number"
                              value={editAmountValue}
                              onChange={(event) => {
                                const nextAmount = Number(event.target.value);

                                setEditAmountValue(event.target.value);
                                setEditValues((currentValues) =>
                                  currentValues
                                    ? { ...currentValues, amount: Number.isFinite(nextAmount) ? nextAmount : 0 }
                                    : currentValues,
                                );
                              }}
                            />
                          </div>
                        ) : (
                          `${expense.currency} ${moneyFormatter.format(expense.amount)}`
                        )}
                      </td>
                      <td className="actions-column">
                        <div className="row-actions">
                          {isEditing ? (
                            <>
                              <button
                                className="primary-button"
                                type="button"
                                disabled={!canSaveEdit || isSaving}
                                onClick={() => {
                                  if (!editValues || !canSaveEdit || isSaving) {
                                    return;
                                  }

                                  void onSaveEdit(expense, {
                                    ...editValues,
                                    description: editValues.description.trim(),
                                  }).then(stopEditing);
                                }}
                              >
                                {isSaving ? "Saving..." : "Save"}
                              </button>
                              <button className="ghost-button" type="button" disabled={isSaving} onClick={stopEditing}>
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="ghost-button"
                                type="button"
                                disabled={isSaving}
                                onClick={() => startEditing(expense)}
                              >
                                Edit
                              </button>
                              <div className="action-menu">
                                <button
                                  className="danger-button menu-trigger"
                                  type="button"
                                  aria-label={`More actions for ${expense.description}`}
                                  aria-expanded={openMenuId === expense.id}
                                  disabled={deletingExpenseId === expense.id || isSaving}
                                  onClick={() => setOpenMenuId((currentId) => currentId === expense.id ? null : expense.id)}
                                >
                                  …
                                </button>
                                {openMenuId === expense.id ? (
                                  <div className="context-menu" role="menu">
                                    <button
                                      className="context-menu-item context-menu-item-danger"
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        onDelete(expense);
                                      }}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                ) : null}
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {bottomSpacerHeight > 0 ? (
                  <tr className="virtual-spacer-row" style={{ height: bottomSpacerHeight }}>
                    <td colSpan={5} />
                  </tr>
                ) : null}
              </>
            ) : (
              <tr>
                <td className="empty-row" colSpan={5}>
                  No expenses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
