# API contract

Base URL: `http://localhost:4000/api`

JSON requests and responses use `Content-Type: application/json`. Authenticated requests send `Authorization: Bearer <token>`.

Initial endpoint groups:

- `POST /auth/register`, `POST /auth/login`
- `GET /restaurants`, `GET /restaurants/:id`, `GET /restaurants/:id/foods`
- `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id`
- `POST /orders`, `GET /orders`, `GET /orders/:id`
- `GET /owner/orders`, `PATCH /owner/orders/:id/status`
- `GET /delivery/deliveries`, `PATCH /delivery/deliveries/:id/status`

These are planned route contracts; request schemas and response envelopes should be defined with each endpoint implementation.
