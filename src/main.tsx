import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { AnalyticsPage } from "./AnalyticsPage";

const isAnalyticsRoute = window.location.pathname.replace(/\/$/, "").endsWith("/analytics");

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    {isAnalyticsRoute ? <AnalyticsPage /> : <App />}
  </StrictMode>,
);
