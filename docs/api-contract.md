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
- `GET /v1/delivery/dashboard` (authenticated delivery partner; completed count, availability, and up to five recent delivered trips)
- `GET /v1/delivery/available-orders` and `POST /v1/delivery/available-orders/:orderId/accept`
- `GET /v1/delivery/profile`, `PUT /v1/delivery/profile`, and `PATCH /v1/delivery/profile/availability`

Delivery partner endpoints require a delivery-partner JWT. The dashboard endpoint returns a `success` and `data` envelope with `completedDeliveries`, `availabilityStatus`, and `recentTrips`. Available orders includes only ready, unassigned orders and acceptance is atomic. Profile routes expose account and vehicle information and allow changing online/offline availability.
