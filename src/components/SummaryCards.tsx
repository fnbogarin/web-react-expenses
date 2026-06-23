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
  if (dolarRate.isLoading) {
    return `USD rate: ${moneyFormatter.format(dolarRate.value)} ARS, updating...`;
  }

  if (dolarRate.error) {
    return `USD rate: ${moneyFormatter.format(dolarRate.value)} ARS fallback`;
  }

  return `USD rate: ${moneyFormatter.format(dolarRate.value)} ARS`;
};

export const SummaryCards = ({ summary, dolarRate }: SummaryCardsProps) => {
  const arsTotal = summary.totalsByCurrency.find((total) => total.currency === "ARS")?.total ?? 0;
  const usdTotal = summary.totalsByCurrency.find((total) => total.currency === "USD")?.total ?? 0;
  const totalInArs = arsTotal + usdTotal * dolarRate.value;
  const totalInUsd = usdTotal + arsTotal / dolarRate.value;

  return (
    <section className="summary-grid" aria-label="Monthly summary">
      <article className="metric-card">
        <span className="metric-label">Current period</span>
        <strong className="metric-value">{summary.monthLabel}</strong>
      </article>

      <article className="metric-card">
        <span className="metric-label">Expenses</span>
        <strong className="metric-value">{summary.totalCount}</strong>
      </article>

      <article className="metric-card metric-card-total">
        <span className="metric-label">Total ARS + USD</span>
        <strong className="metric-value">
          ARS {moneyFormatter.format(totalInArs)}
        </strong>
        <span className="metric-note">USD {moneyFormatter.format(totalInUsd)}</span>
        <span className="metric-note">{getRateLabel(dolarRate)}</span>
      </article>

      {summary.totalsByCurrency.map((total) => (
        <article className="metric-card" key={total.currency}>
          <span className="metric-label">Total {total.currency}</span>
          <strong className="metric-value">
            {total.currency} {moneyFormatter.format(total.total)}
          </strong>
        </article>
      ))}
    </section>
  );
};
