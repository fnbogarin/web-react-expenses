import type { ExpenseSummary } from "../types/expense";

const moneyFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

interface SummaryCardsProps {
  summary: ExpenseSummary;
  dolarRate: {
    value: number;
    fetchedAt: string | null;
    sourceUrl: string | null;
    isLoading: boolean;
    error: string | null;
  };
}

const getRateLabel = (dolarRate: SummaryCardsProps["dolarRate"]): string => {
  const suffix = dolarRate.isLoading ? ", updating..." : dolarRate.error ? " fallback" : "";
  return `ARS ${moneyFormatter.format(dolarRate.value)} / USD${suffix}`;
};

export const SummaryCards = ({ summary, dolarRate }: SummaryCardsProps) => {
  const arsTotal = summary.totalsByCurrency.find((total) => total.currency === "ARS")?.total ?? 0;
  const usdTotal = summary.totalsByCurrency.find((total) => total.currency === "USD")?.total ?? 0;
  const totalInArs = arsTotal + usdTotal * dolarRate.value;
  const totalInUsd = usdTotal + arsTotal / dolarRate.value;

  return (
    <section className="summary-grid" aria-label="Monthly summary">
      <article className="metric-card metric-card-total">
        <span className="metric-label">Total spending</span>
        <strong className="metric-value">ARS {moneyFormatter.format(totalInArs)}</strong>
        <span className="metric-note">USD equivalent: {moneyFormatter.format(totalInUsd)}</span>
        <span className="metric-note">FX: {getRateLabel(dolarRate)}</span>
      </article>
      <article className="metric-card">
        <span className="metric-label">Spent in ARS</span>
        <strong className="metric-value">{moneyFormatter.format(arsTotal)}</strong>
        <span className="metric-note">Original currency</span>
      </article>
      <article className="metric-card">
        <span className="metric-label">Spent in USD</span>
        <strong className="metric-value">{moneyFormatter.format(usdTotal)}</strong>
        <span className="metric-note">Original currency</span>
      </article>
      <article className="metric-card">
        <span className="metric-label">Transactions</span>
        <strong className="metric-value">{summary.totalCount}</strong>
        <span className="metric-note">This period</span>
      </article>
    </section>
  );
};
