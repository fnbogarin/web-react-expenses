import { CategoryManager } from "./components/CategoryManager";
import { useCategories } from "./api/useCategories";

export const CategoryRulesPage = () => {
  const categories = useCategories();

  return (
    <main className="app-frame">
      <aside className="app-sidebar" aria-label="Primary navigation">
        <div className="brand-block">
          <strong>Expense Bot</strong>
          <span>Personal finances</span>
        </div>
        <nav className="sidebar-nav">
          <a className="sidebar-link" href={`${import.meta.env.BASE_URL}`}>Expenses</a>
          <a className="sidebar-link" href={`${import.meta.env.BASE_URL}analytics`}>Analytics</a>
          <a className="sidebar-link sidebar-link-active" href={`${import.meta.env.BASE_URL}categories`}>Categories &amp; rules</a>
        </nav>
        <div className="sidebar-connection">
          <strong>{categories.error ? "API unavailable" : "API connected"}</strong>
          <span>{categories.error ? "Fallback categories" : "Live data"}</span>
        </div>
      </aside>

      <section className="app-content categories-page">
        <header className="app-header">
          <div>
            <p className="eyebrow">Configuration</p>
            <h1>Categories &amp; rules</h1>
            <p className="page-subtitle">Control how expenses are organized automatically</p>
          </div>
        </header>

        <CategoryManager
          error={categories.error}
          isLoading={categories.isLoading}
          onDelete={categories.deleteCategory}
          onSave={categories.saveCategory}
          rules={categories.rules}
        />
      </section>
    </main>
  );
};
