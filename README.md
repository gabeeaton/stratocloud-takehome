# StratoCloud Take-Home

A full-stack user identity dashboard using Go and React.

## Project structure

- `backend/` — Go API
- `frontend/` — React application

## Running the backend

Requires Go 1.22 or newer.

```sh
cd backend
go run .
```

The API listens at `http://localhost:8080`.

```sh
curl http://localhost:8080/api/users
```

Run the backend tests from the same directory with `go test ./...`.

The endpoint returns the original dates and computes `daysSincePasswordChange`
and `daysSinceLastAccess` on every request. Both values count UTC calendar
days; they are never stored as fixed values. Invalid or future activity dates
produce an internal server error rather than misleading metrics. The dates in
the supplied sample data are preserved verbatim, including chronological
inconsistencies between account creation and activity dates.

## Running the frontend

Requires Node.js 20.19+ (20.x) or 22.12+ and npm. With the backend running,
open a second terminal from the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` to
the Go server on port 8080, so the browser can use a same-origin API request.
Use `npm run build` to type-check and create a production bundle. The Vite
preview server also proxies the API for local verification; a production
deployment must route `/api` to the Go service separately.

## Design decisions

- **Go:** one read-only endpoint using the standard library. The eight sample
  records live in memory, so no database or additional backend framework is
  needed. Dates are calculated at request time using one UTC reference day.
- **React:** TypeScript, native fetch, local component state, and plain CSS.
  The API module validates responses; the dashboard owns request and filter
  state; the table renders the data. No global store or UI framework is needed.
- **Local development:** Vite proxies API requests to Go, avoiding separate
  cross-origin configuration for this assignment.

This keeps the solution easy to run and review. It is a demo using sample data,
not a production identity-management service.

## Filtering and security indicators

The MFA filter is client-side because the API returns only eight sample users.
It defaults to all users and can show enabled or disabled accounts without
another API request. Summary cards always describe the complete dataset.
Filtering persists when the user refreshes the data, and a no-match state
offers a way to clear the filter.

The dashboard flags passwords older than 365 days (strictly greater than 365)
and accounts with at least 90 days since last access. These are assignment
thresholds, not general security policy. Text labels accompany colors for
accessibility, and the thresholds use the elapsed days computed by Go.

## Frontend tests

From the frontend directory, run:

```sh
npm test
```

Use `npm run test:watch` for interactive development. The Vitest suite uses
React Testing Library with jsdom for dashboard behavior and mocked fetch/API
responses for deterministic tests. It covers:

- MFA filters and empty results
- Password-age and inactivity threshold boundaries
- API success, malformed responses, and network/HTTP errors
- Dashboard loading, error recovery, refresh, user counts, and risk labels

These tests do not require the Go server to be running. They complement, but
do not replace, an end-to-end check against the running Go API in a browser.
