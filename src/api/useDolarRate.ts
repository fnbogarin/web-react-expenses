import { useEffect, useState } from "react";

import { getCriptoDollarRate, type DollarRate } from "./client";

const CACHE_KEY = "expense-bot:dolarito-cripto-selling-rate";
const CACHE_TTL_MS = 10 * 60 * 1000;
const FALLBACK_RATE = 1480;

interface CachedDollarRate extends DollarRate {
  cachedAt: number;
}

interface DolarRateState {
  value: number;
  fetchedAt: string | null;
  sourceUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

const isCachedDollarRate = (value: unknown): value is CachedDollarRate => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as CachedDollarRate;

  return (
    typeof candidate.value === "number" &&
    Number.isFinite(candidate.value) &&
    candidate.value > 0 &&
    typeof candidate.fetchedAt === "string" &&
    typeof candidate.sourceUrl === "string" &&
    typeof candidate.cachedAt === "number"
  );
};

const readCachedRate = (): CachedDollarRate | null => {
  try {
    const rawValue = window.localStorage.getItem(CACHE_KEY);

    if (!rawValue) {
      return null;
    }

    const parsedValue: unknown = JSON.parse(rawValue);

    return isCachedDollarRate(parsedValue) ? parsedValue : null;
  } catch {
    return null;
  }
};

const writeCachedRate = (rate: DollarRate): void => {
  const cachedRate: CachedDollarRate = {
    ...rate,
    cachedAt: Date.now(),
  };

  window.localStorage.setItem(CACHE_KEY, JSON.stringify(cachedRate));
};

export const useDolarRate = (): DolarRateState => {
  const [state, setState] = useState<DolarRateState>(() => {
    const cachedRate = readCachedRate();

    if (cachedRate) {
      return {
        value: cachedRate.value,
        fetchedAt: cachedRate.fetchedAt,
        sourceUrl: cachedRate.sourceUrl,
        isLoading: Date.now() - cachedRate.cachedAt >= CACHE_TTL_MS,
        error: null,
      };
    }

    return {
      value: FALLBACK_RATE,
      fetchedAt: null,
      sourceUrl: null,
      isLoading: true,
      error: null,
    };
  });

  useEffect(() => {
    const cachedRate = readCachedRate();
    let isMounted = true;
    let timeoutId: number | undefined;

    const scheduleRefresh = (delayMs: number): void => {
      timeoutId = window.setTimeout(() => {
        void refreshRate();
      }, delayMs);
    };

    const refreshRate = async (): Promise<void> => {
      try {
        const rate = await getCriptoDollarRate();

        writeCachedRate(rate);

        if (!isMounted) {
          return;
        }

        setState({
          value: rate.value,
          fetchedAt: rate.fetchedAt,
          sourceUrl: rate.sourceUrl,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setState((currentState) => ({
          ...currentState,
          isLoading: false,
          error: error instanceof Error ? error.message : "Unknown dollar rate error",
        }));
      } finally {
        if (isMounted) {
          scheduleRefresh(CACHE_TTL_MS);
        }
      }
    };

    if (cachedRate && Date.now() - cachedRate.cachedAt < CACHE_TTL_MS) {
      scheduleRefresh(CACHE_TTL_MS - (Date.now() - cachedRate.cachedAt));
    } else {
      void refreshRate();
    }

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  return state;
};
