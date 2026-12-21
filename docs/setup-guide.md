# Setup guide

Install Node.js 20.9 or newer and npm, then run `npm install` in both `frontend/` and `backend/`. Install PostgreSQL and create a `foodiego` database. Copy `backend/.env.example` to `backend/.env` and update its database URL and JWT secret.

Run `npm run dev` in each package directory. The frontend uses port 3000 and the backend uses port 4000 by default. The backend health check is available at `GET /health`.
