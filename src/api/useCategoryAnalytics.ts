import { useEffect, useState } from "react";

import { getCategoryAnalytics, type ExpenseQueryParams } from "./client";
import type { CategoryAnalytics } from "../types/expense";

interface CategoryAnalyticsState {
  analytics: CategoryAnalytics | null;
  error: string | null;
  isLoading: boolean;
}

export const useCategoryAnalytics = (params: ExpenseQueryParams): CategoryAnalyticsState => {
  const [state, setState] = useState<CategoryAnalyticsState>({
    analytics: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    let cancelled = false;

    setState((currentState) => ({ ...currentState, error: null, isLoading: true }));

    void getCategoryAnalytics(params)
      .then((analytics) => {
        if (!cancelled) {
          setState({ analytics, error: null, isLoading: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ analytics: null, error: "Analytics are unavailable.", isLoading: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [params.endDate, params.startDate]);

  return state;
};
