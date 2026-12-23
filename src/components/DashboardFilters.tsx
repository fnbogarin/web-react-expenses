export type DateFilterMode = "day" | "month" | "year" | "range";

export interface DashboardFilterState {
  search: string;
  dateMode: DateFilterMode;
  day: string;
  month: string;
  year: string;
  rangeStart: string;
  rangeEnd: string;
}

interface DashboardFiltersProps {
  filters: DashboardFilterState;
  onChange: (filters: DashboardFilterState) => void;
  showSearch?: boolean;
  className?: string;
}

const getMonthLabel = (value: string): string => {
  const date = new Date(`${value}-01T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
};

const shiftMonth = (value: string, amount: number): string => {
  const date = new Date(`${value}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  date.setMonth(date.getMonth() + amount);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

export const DashboardFilters = ({ filters, onChange, showSearch = true, className }: DashboardFiltersProps) => {
  const updateFilter = <Key extends keyof DashboardFilterState>(key: Key, value: DashboardFilterState[Key]): void => {
    onChange({ ...filters, [key]: value });
  };

  const useMonth = (month: string): void => {
    onChange({ ...filters, dateMode: "month", month });
  };

  return (
    <section className={["filters-panel", className].filter(Boolean).join(" ")} aria-label="Expense period filters">
      {showSearch ? (
        <div className="filter-field filter-search">
          <label htmlFor="expense-search">Search</label>
          <input
            id="expense-search"
            type="search"
            value={filters.search}
            placeholder="Description, category, amount"
            onChange={(event) => updateFilter("search", event.target.value)}
          />
        </div>
      ) : null}

      <div className="period-controls">
        <button className="ghost-button" type="button" onClick={() => useMonth(shiftMonth(filters.month, -1))}>
          Previous
        </button>
        <strong className="period-label">{getMonthLabel(filters.month)}</strong>
        <button className="ghost-button" type="button" onClick={() => useMonth(shiftMonth(filters.month, 1))}>
          Next
        </button>
        <span className="period-range">
          {filters.dateMode === "month" ? `01/${filters.month.split("-")[1]}/${filters.month.split("-")[0]} – ${new Date(Number(filters.month.split("-")[0]), Number(filters.month.split("-")[1]), 0).toLocaleDateString("en-GB")}` : "Custom period"}
        </span>
      </div>

      <details className="custom-range-control">
        <summary className="ghost-button">Custom range</summary>
        <div className="custom-range-fields">
          <label>
            From
            <input type="date" value={filters.rangeStart} onChange={(event) => updateFilter("rangeStart", event.target.value)} />
          </label>
          <label>
            To
            <input type="date" value={filters.rangeEnd} onChange={(event) => updateFilter("rangeEnd", event.target.value)} />
          </label>
          <button className="primary-button" type="button" onClick={() => updateFilter("dateMode", "range")}>Apply</button>
        </div>
      </details>
    </section>
  );
};
