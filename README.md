# Expense Bot Web

React + Vite web app for the Expense Bot API.

This folder is intentionally self-contained so it can later be moved out of the bot repository.

## Run locally

```bash
cd web
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173`.

## Configuration

Create `.env.local` when the API is not served from the same origin:

```bash
VITE_API_BASE_URL=http://localhost:3000/v1
```

By default the app uses:

```bash
VITE_API_BASE_URL=http://localhost:3000/v1
```

The backend service is expected to expose the Expense Bot API on port `3000`.

## Backend API

The backend exposes these endpoints:

```txt
GET /v1/expenses/recent?chatId=123&limit=100&search=taxi&startDate=2026-06-01T00:00:00.000Z&endDate=2026-07-01T00:00:00.000Z
GET /v1/expenses/summary/month?chatId=123&search=taxi&startDate=2026-06-01T00:00:00.000Z&endDate=2026-07-01T00:00:00.000Z
```

All query params are optional. When `chatId` is omitted, the backend returns expenses across all chats. `search` is matched case-insensitively against description, category, and amount text. `startDate` is inclusive and `endDate` is exclusive.

Expected `GET /v1/expenses/recent` response:

```json
[
  {
    "id": "expense-id",
    "amount": 12450,
    "currency": "ARS",
    "description": "Supermercado",
    "category": "groceries",
    "createdAt": "2026-06-10T12:00:00.000Z"
  }
]
```

Expected `GET /v1/expenses/summary/month` response:

```json
{
  "monthLabel": "junio de 2026",
  "totalsByCurrency": [
    {
      "currency": "ARS",
      "total": 19650
    },
    {
      "currency": "USD",
      "total": 18
    }
  ],
  "totalCount": 3
}
```

If the API is unavailable, the app renders mock data so UI work can continue.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run docker:build
```

## Docker

Build only the web image from this folder:

```bash
npm run docker:build
```

From the backend repository root, rebuild and run the web service with Docker Compose:

```bash
npm run docker:web:rebuild
npm run docker:web:up
```

The compose service publishes the web app at:

```txt
http://localhost:8080/web/
```

Inside Docker, Nginx serves the React build under `/web/`. The React build is configured through `VITE_API_BASE_URL` to call `http://localhost:3000/v1`, where the backend compose service exposes the API.

## Project layout

```txt
src/
  api/          API client, dashboard data hook, mock fallback data
  components/   Reusable UI components
  styles/       Global app styles
  types/        Frontend API/domain types
```
