# Agent Notes

This is the React + Vite frontend for the Expense Bot API.

## Intent

- This project has been moved into its own git repository, currently living inside a larger local monorepo/workspace.
- Keep the app self-contained. Do not rely on source files, package scripts, or config from sibling projects unless the user explicitly asks for cross-repo work.
- A sibling backend repo may exist locally, but this frontend should remain portable as an independent project.
- Treat `/v1` as the API namespace.
- The web app should call the API through `http://localhost:3000/v1` by default.
- Do not put API routes under `/web`; `/web` is only the frontend serving path.
- Keep Vite `base` set to `/web/` while Docker/Nginx serves the built app from that path.
- Prefer simple, report-friendly UI over marketing-style pages.

## Current state

- The app renders an operational expenses dashboard with summary cards, an expense editor, and a recent expenses table.
- The dashboard supports search and day/month/year/range date filters.
- The UI supports creating, editing, and deleting expenses through the API when available.
- If the CRUD API is unavailable, mutations are reflected locally and the user sees a notice.
- `src/api/client.ts` reads `VITE_API_BASE_URL`, defaulting to `http://localhost:3000/v1`.
- Vite dev server runs on port `5173` and proxies `/v1` to `http://localhost:3000`.
- `src/api/useExpensesDashboard.ts` falls back to mock data when the API is missing.
- `src/api/useDolarRate.ts` fetches the cripto dollar rate, caches it in local storage for 10 minutes, and falls back to a static ARS rate.
- Docker support lives in this repo through `Dockerfile` and `nginx.conf`.
- The Docker image serves the frontend at `/web/` and proxies `/v1/` to `http://app:3000/v1/`.

## API contract

The backend API is expected under `/v1` and currently consumed through:

- `GET /v1/expenses/recent`
- `GET /v1/expenses/summary/month`
- `POST /v1/expenses`
- `PATCH /v1/expenses/:expenseId`
- `DELETE /v1/expenses/:expenseId`
- `GET /v1/dollar/cripto`

Expense list and summary endpoints accept optional `search`, `startDate`, `endDate`, and `limit` query params. Older backend docs may mention `chatId`; the current frontend does not send it.

Dates are sent as ISO strings. `startDate` is inclusive and `endDate` is exclusive.

## Project commands

- `npm run dev` starts Vite locally.
- `npm run build` runs `tsc --noEmit` and builds with Vite.
- `npm run preview` previews the production build.
- `npm run lint` currently runs TypeScript checking with `tsc --noEmit`.
- `npm run docker:build` builds the frontend Docker image.

## Frontend conventions

- Use TypeScript and React functional components.
- Keep API response types in `src/types`.
- Keep fetch wrappers in `src/api`.
- Keep data-fetching hooks in `src/api` when they are API-facing and app-specific.
- Keep reusable view pieces in `src/components`.
- Keep global styling in `src/styles/app.css` unless a broader styling structure becomes necessary.
- Keep styling restrained and dense enough for operational/reporting views.
- Avoid adding a router until there is a second real page.
- Avoid monorepo coupling in imports, scripts, Docker config, and documentation.
