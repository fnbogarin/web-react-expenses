import { useEffect, useState } from "react";

import type { CategoryKeywordRule } from "../types/expense";

interface CategoryManagerProps {
  error: string | null;
  isLoading: boolean;
  onDelete: (category: string) => Promise<void>;
  onSave: (category: string, keywords: string[]) => Promise<void>;
  rules: CategoryKeywordRule[];
}

const splitKeywords = (value: string): string[] => {
  return value
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
};

export const CategoryManager = ({ error, isLoading, onDelete, onSave, rules }: CategoryManagerProps) => {
  const [category, setCategory] = useState("");
  const [keywords, setKeywords] = useState("");
  const [savingCategory, setSavingCategory] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const customRules = rules.filter((rule) => rule.source === "custom");
  const canSave = category.trim().length > 0 && splitKeywords(keywords).length > 0 && !savingCategory;

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timeoutId = window.setTimeout(() => setNotice(null), 3000);

    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const save = async (): Promise<void> => {
    if (!canSave) {
      return;
    }

    setSavingCategory(category);
    setNotice(null);

    try {
      await onSave(category, splitKeywords(keywords));
      setCategory("");
      setKeywords("");
      setNotice("Category keywords saved.");
    } catch {
      setNotice("Could not save category keywords.");
    } finally {
      setSavingCategory(null);
    }
  };

  const deleteRule = async (ruleCategory: string): Promise<void> => {
    const confirmed = window.confirm(`Delete keywords for "${ruleCategory}"?`);

    if (!confirmed) {
      return;
    }

    setSavingCategory(ruleCategory);
    setNotice(null);

    try {
      await onDelete(ruleCategory);
      setNotice("Category keywords deleted.");
    } catch {
      setNotice("Could not delete category keywords.");
    } finally {
      setSavingCategory(null);
    }
  };

  return (
    <section className="category-manager" aria-labelledby="category-manager-title">
      <div className="section-heading">
        <h2 id="category-manager-title">Categories and keywords</h2>
        <span className="status">{isLoading ? "Loading" : error ? "Fallback" : "Live API"}</span>
      </div>

      {error ? (
        <div className="notice" role="status">
          Category API unavailable. Static categories are still available.
        </div>
      ) : null}

      {notice ? (
        <div className="notice" role="status">
          {notice}
        </div>
      ) : null}

      <form
        className="category-form"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="filter-field">
          <label htmlFor="category-name">Category</label>
          <input
            id="category-name"
            type="text"
            value={category}
            placeholder="parking"
            onChange={(event) => setCategory(event.target.value)}
          />
        </div>
        <div className="filter-field category-keywords-field">
          <label htmlFor="category-keywords">Keywords</label>
          <input
            id="category-keywords"
            type="text"
            value={keywords}
            placeholder="garage, parking, cochera"
            onChange={(event) => setKeywords(event.target.value)}
          />
        </div>
        <button className="primary-button" type="submit" disabled={!canSave}>
          {savingCategory === category && category ? "Saving..." : "Save"}
        </button>
      </form>

      <div className="keyword-rules">
        {customRules.length > 0 ? (
          customRules.map((rule) => (
            <article className="keyword-rule" key={rule.category}>
              <div>
                <strong>{rule.category}</strong>
                <p>{rule.keywords.join(", ")}</p>
              </div>
              <button
                className="danger-button"
                type="button"
                disabled={savingCategory === rule.category}
                onClick={() => void deleteRule(rule.category)}
              >
                {savingCategory === rule.category ? "Deleting..." : "Delete"}
              </button>
            </article>
          ))
        ) : (
          <div className="empty-state compact-empty">No custom category keywords yet.</div>
        )}
      </div>
    </section>
  );
};
