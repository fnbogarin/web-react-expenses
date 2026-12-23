import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { AnalyticsPage } from "./AnalyticsPage";
import { CategoryRulesPage } from "./CategoryRulesPage";

const isAnalyticsRoute = window.location.pathname.replace(/\/$/, "").endsWith("/analytics");
const isCategoriesRoute = window.location.pathname.replace(/\/$/, "").endsWith("/categories");

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    {isAnalyticsRoute ? <AnalyticsPage /> : isCategoriesRoute ? <CategoryRulesPage /> : <App />}
  </StrictMode>,
);
