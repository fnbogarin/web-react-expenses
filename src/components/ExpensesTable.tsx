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
  onAdd: () => void;
  onDelete: (expense: Expense) => void;
  onSaveEdit: (expense: Expense, values: ExpenseFormValues) => Promise<void>;
}

const getExpenseFormValues = (expense: Expense): ExpenseFormValues => ({
  amount: expense.amount,
  description: expense.description,
  category: expense.category,
});

export const ExpensesTable = ({
  deletingExpenseId,
  categories,
  expenses,
  isSaving,
  onAdd,
  onDelete,
  onSaveEdit,
}: ExpensesTableProps) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<ExpenseFormValues | null>(null);
  const [editAmountValue, setEditAmountValue] = useState("");
  const totalHeight = expenses.length * rowHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscanRowCount);
  const endIndex = Math.min(
    expenses.length,
    startIndex + visibleRowCount + overscanRowCount * 2,
  );
  const visibleExpenses = useMemo(
    () => expenses.slice(startIndex, endIndex),
    [endIndex, expenses, startIndex],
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
        <h2 id="recent-expenses-title">Recent expenses</h2>
        <button className="icon-button" type="button" aria-label="Add expense" title="Add expense" onClick={onAdd}>
          +
        </button>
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
            {expenses.length > 0 ? (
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
                          <span className="category-pill">{expense.category}</span>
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
                              <button
                                className="danger-button"
                                type="button"
                                disabled={deletingExpenseId === expense.id || isSaving}
                                onClick={() => onDelete(expense)}
                              >
                                {deletingExpenseId === expense.id ? "Deleting..." : "Delete"}
                              </button>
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
