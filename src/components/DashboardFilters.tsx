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

export const DashboardFilters = ({
  filters,
  onChange,
  showSearch = true,
  className,
}: DashboardFiltersProps) => {
  const updateFilter = <Key extends keyof DashboardFilterState>(
    key: Key,
    value: DashboardFilterState[Key],
  ): void => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  return (
    <section className={["filters-panel", className].filter(Boolean).join(" ")} aria-label="Expense filters">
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

      <div className="filter-field">
        <label htmlFor="date-mode">Date</label>
        <select
          id="date-mode"
          value={filters.dateMode}
          onChange={(event) => updateFilter("dateMode", event.target.value as DateFilterMode)}
        >
          <option value="day">Day</option>
          <option value="month">Month</option>
          <option value="year">Year</option>
          <option value="range">Range</option>
        </select>
      </div>

      {filters.dateMode === "day" ? (
        <div className="filter-field">
          <label htmlFor="date-day">Day</label>
          <input
            id="date-day"
            type="date"
            value={filters.day}
            onChange={(event) => updateFilter("day", event.target.value)}
          />
        </div>
      ) : null}

      {filters.dateMode === "month" ? (
        <div className="filter-field">
          <label htmlFor="date-month">Month</label>
          <input
            id="date-month"
            type="month"
            value={filters.month}
            onChange={(event) => updateFilter("month", event.target.value)}
          />
        </div>
      ) : null}

      {filters.dateMode === "year" ? (
        <div className="filter-field">
          <label htmlFor="date-year">Year</label>
          <input
            id="date-year"
            type="number"
            min="2000"
            max="2100"
            value={filters.year}
            onChange={(event) => updateFilter("year", event.target.value)}
          />
        </div>
      ) : null}

      {filters.dateMode === "range" ? (
        <>
          <div className="filter-field">
            <label htmlFor="date-start">From</label>
            <input
              id="date-start"
              type="date"
              value={filters.rangeStart}
              onChange={(event) => updateFilter("rangeStart", event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="date-end">To</label>
            <input
              id="date-end"
              type="date"
              value={filters.rangeEnd}
              onChange={(event) => updateFilter("rangeEnd", event.target.value)}
            />
          </div>
        </>
      ) : null}
    </section>
  );
};
