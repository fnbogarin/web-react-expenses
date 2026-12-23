import { useCallback, useEffect, useState } from "react";

import { deleteCategoryKeywords, getCategories, saveCategoryKeywords } from "./client";
import { expenseCategories, type CategoryKeywordRule, type CategorySettings } from "../types/expense";

interface CategoriesState {
  categories: string[];
  error: string | null;
  isLoading: boolean;
  rules: CategoryKeywordRule[];
}

interface CategoriesApi extends CategoriesState {
  deleteCategory: (category: string) => Promise<void>;
  reload: () => void;
  saveCategory: (category: string, keywords: string[]) => Promise<void>;
}

const fallbackSettings: CategorySettings = {
  categories: expenseCategories,
  rules: expenseCategories.map((category) => ({
    category,
    keywords: [],
    source: "built-in",
  })),
};

export const useCategories = (): CategoriesApi => {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<CategoriesState>({
    ...fallbackSettings,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async (): Promise<void> => {
      try {
        const settings = await getCategories();

        if (!isMounted) {
          return;
        }

        setState({
          categories: settings.categories.length > 0 ? settings.categories : expenseCategories,
          rules: settings.rules,
          error: null,
          isLoading: false,
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setState({
          ...fallbackSettings,
          error: error instanceof Error ? error.message : "Unknown API error",
          isLoading: false,
        });
      }
    };

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((currentReloadKey) => currentReloadKey + 1);
  }, []);

  const saveCategory = useCallback(async (category: string, keywords: string[]): Promise<void> => {
    await saveCategoryKeywords(category, keywords);
    reload();
  }, [reload]);

  const deleteCategory = useCallback(async (category: string): Promise<void> => {
    await deleteCategoryKeywords(category);
    reload();
  }, [reload]);

  return {
    ...state,
    deleteCategory,
    reload,
    saveCategory,
  };
};
