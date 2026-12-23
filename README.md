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
