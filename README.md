# FoodieGo

A food delivery application with a Next.js frontend and an Express API backed by PostgreSQL.

## Project structure

- `frontend/` — Next.js App Router application.
- `backend/` — Express API and feature modules.
- `database/` — SQL migrations and seed data.
- `docs/` — requirements, architecture, API, database, workflow, and setup notes.

## Prerequisites

- Node.js 20.9 or newer and npm.
- PostgreSQL for the backend.

## Install

```sh
cd frontend && npm install
cd ../backend && npm install
```

Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and `JWT_SECRET` before starting the API.

Start the frontend and backend in separate terminals:

```sh
cd frontend && npm run dev
```

```sh
cd backend && npm run dev
```

The frontend runs on `http://localhost:3000`; the API defaults to `http://localhost:4000`.
