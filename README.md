# StratoCloud Take-Home

A full-stack user identity dashboard using Go and React.

## Project structure

- `backend/` — Go API
- `frontend/` — React application

Setup instructions will be added as the application is implemented.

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
