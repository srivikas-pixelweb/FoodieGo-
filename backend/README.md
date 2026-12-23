# Backend admin account

From the `backend` directory, set these environment variables and run
`npm run create-admin`:

- `ADMIN_NAME` (at least 3 characters)
- `ADMIN_EMAIL`
- `ADMIN_PHONE` (at least 10 characters)
- `ADMIN_PASSWORD` (at least 8 characters)

The script hashes the password with bcrypt and inserts an `admin` into the
existing `users` table. It creates at most one admin: rerunning it leaves an
existing admin unchanged. If the supplied email already belongs to a
non-admin account, the script fails without modifying that account.
