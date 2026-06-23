import type { Expense, ExpenseSummary } from "../types/expense";

export const mockExpenses: Expense[] = [
  {
    id: "mock-1",
    amount: 12450,
    currency: "ARS",
    description: "Supermercado",
    category: "groceries",
    createdAt: new Date().toISOString(),
  },
  {
    id: "mock-2",
    amount: 18,
    currency: "USD",
    description: "Hosting",
    category: "services",
    createdAt: new Date().toISOString(),
  },
  {
    id: "mock-3",
    amount: 7200,
    currency: "ARS",
    description: "Taxi",
    category: "transport",
    createdAt: new Date().toISOString(),
  },
];

export const mockSummary: ExpenseSummary = {
  monthLabel: new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
  }).format(new Date()),
  totalsByCurrency: [
    { currency: "ARS", total: 19650 },
    { currency: "USD", total: 18 },
  ],
  totalCount: mockExpenses.length,
};
