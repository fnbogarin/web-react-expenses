import { useEffect, useState } from "react";

import type { Expense, ExpenseFormValues } from "../types/expense";

interface ExpenseEditorProps {
  categories: string[];
  expense: Expense | null;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (values: ExpenseFormValues) => Promise<void>;
}

const getInitialValues = (expense: Expense | null): ExpenseFormValues => ({
  amount: expense?.amount ?? 0,
  description: expense?.description ?? "",
  category: expense?.category ?? "other",
});

export const ExpenseEditor = ({ categories, expense, isSaving, onCancel, onSave }: ExpenseEditorProps) => {
  const [values, setValues] = useState<ExpenseFormValues>(() => getInitialValues(expense));
  const [amountValue, setAmountValue] = useState(() => String(expense?.amount ?? ""));
  const isEditing = Boolean(expense);
  const categoryOptions = categories.includes(values.category) ? categories : [values.category, ...categories];

  useEffect(() => {
    setValues(getInitialValues(expense));
    setAmountValue(String(expense?.amount ?? ""));
  }, [expense]);

  const canSave = values.description.trim().length > 0 && Number.isFinite(values.amount) && values.amount > 0;

  return (
    <section className="editor-panel" aria-labelledby="expense-editor-title">
      <div className="section-heading editor-heading">
        <h2 id="expense-editor-title">{isEditing ? "Edit expense" : "Add expense"}</h2>
        <button className="ghost-button" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>

      <form
        className="expense-form"
        onSubmit={(event) => {
          event.preventDefault();

          if (!canSave || isSaving) {
            return;
          }

          void onSave({
            ...values,
            description: values.description.trim(),
          });
        }}
      >
        <div className="filter-field form-description">
          <label htmlFor="expense-description">Description</label>
          <input
            id="expense-description"
            type="text"
            value={values.description}
            onChange={(event) =>
              setValues((currentValues) => ({
                ...currentValues,
                description: event.target.value,
              }))
            }
          />
        </div>

        <div className="filter-field">
          <label htmlFor="expense-amount">Amount</label>
          <input
            id="expense-amount"
            type="number"
            min="0"
            step="0.01"
            value={amountValue}
            onChange={(event) => {
              const nextAmount = Number(event.target.value);

              setAmountValue(event.target.value);
              setValues((currentValues) => ({
                ...currentValues,
                amount: Number.isFinite(nextAmount) ? nextAmount : 0,
              }));
            }}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="expense-category">Category</label>
          <select
            id="expense-category"
            value={values.category}
            onChange={(event) =>
              setValues((currentValues) => ({
                ...currentValues,
                category: event.target.value as ExpenseFormValues["category"],
              }))
            }
          >
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={!canSave || isSaving}>
            {isSaving ? "Saving..." : isEditing ? "Save" : "Add"}
          </button>
        </div>
      </form>
    </section>
  );
};
