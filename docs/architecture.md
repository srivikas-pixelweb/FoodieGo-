# Architecture

The application is split into a Next.js frontend and an Express API. The frontend uses the App Router and groups route pages by authentication, customer, owner, admin, and delivery roles. The backend organizes API code by domain module and uses PostgreSQL through `pg`.

Browser requests reach the API over HTTP. Authentication, request validation, and database access belong in backend middleware and modules. Environment-specific secrets are kept in `backend/.env` and are not committed.
