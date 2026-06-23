import type { CategoryAnalytics } from "../types/expense";

const colors = ["#287db5", "#21a179", "#e09b38", "#9b6cc4", "#dc6b75", "#4a9fbb", "#74839a"];
const circumference = 2 * Math.PI * 40;
const moneyFormatter = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

interface CategoryChartsProps {
  analytics: CategoryAnalytics;
}

export const CategoryCharts = ({ analytics }: CategoryChartsProps) => {
  const categoriesByCurrency = analytics.categories.reduce<Record<string, CategoryAnalytics["categories"]>>(
    (groups, category) => ({ ...groups, [category.currency]: [...(groups[category.currency] ?? []), category] }),
    {},
  );

  return (
    <section className="charts-section" aria-labelledby="category-charts-title">
      <div className="section-heading">
        <div>
          <h2 id="category-charts-title">Spending by category</h2>
          <p className="section-note">{analytics.periodLabel} · Percentages are calculated per currency.</p>
        </div>
      </div>

      <div className="charts-grid">
        {Object.entries(categoriesByCurrency).map(([currency, categories]) => {
          let offset = 0;

          return (
            <article className="chart-card" key={currency}>
              <h3>{currency}</h3>
              <div className="chart-content">
                <svg aria-label={`${currency} category distribution`} className="donut-chart" role="img" viewBox="0 0 100 100">
                  <circle className="donut-track" cx="50" cy="50" fill="none" r="40" strokeWidth="16" />
                  {categories.map((item, index) => {
                    const length = (item.percentage / 100) * circumference;
                    const segment = (
                      <circle
                        cx="50"
                        cy="50"
                        fill="none"
                        key={item.category}
                        r="40"
                        stroke={colors[index % colors.length]}
                        strokeDasharray={`${length} ${circumference - length}`}
                        strokeDashoffset={-offset}
                        strokeWidth="16"
                        transform="rotate(-90 50 50)"
                      />
                    );
                    offset += length;
                    return segment;
                  })}
                  <text className="donut-total" textAnchor="middle" x="50" y="48">{currency}</text>
                  <text className="donut-caption" textAnchor="middle" x="50" y="60">by category</text>
                </svg>

                <ul className="chart-legend">
                  {categories.map((item, index) => (
                    <li key={item.category}>
                      <span className="legend-dot" style={{ background: colors[index % colors.length] }} />
                      <span className="legend-category">{item.category}</span>
                      <strong>{item.percentage.toFixed(1)}%</strong>
                      <span>{currency} {moneyFormatter.format(item.total)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
