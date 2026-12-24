# API contract

Base URL: `http://localhost:5000/api`

JSON requests and responses use `Content-Type: application/json`. Authenticated requests send `Authorization: Bearer <token>`.

Initial endpoint groups:

- `POST /auth/register`, `POST /auth/login`
- `GET /restaurants`, `GET /restaurants/:id`, `GET /restaurants/:id/foods`
- `GET /restaurants/categories`, `GET /restaurants/foods`
- `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id`
- `POST /orders`, `GET /orders`, `GET /orders/:id`
- `GET /owner/orders`, `PATCH /owner/orders/:id/status`
- `GET /delivery/deliveries`, `PATCH /delivery/deliveries/:id/status`
- `GET /v1/delivery/dashboard` (authenticated delivery partner; completed count, availability, and up to five recent delivered trips)
- `GET /v1/delivery/available-orders` and `POST /v1/delivery/available-orders/:orderId/accept`
- `GET /v1/delivery/profile`, `PUT /v1/delivery/profile`, and `PATCH /v1/delivery/profile/availability`

The `/restaurants/categories` endpoint returns the shared category records with counts of available foods from approved restaurants. `/restaurants/foods` returns available foods for approved restaurants, including category and restaurant display fields.

The `/restaurants/:id` detail/menu route, cart, customer order, and delivery endpoint groups above remain planned.

Restaurant manager registration and review:

- `GET /restaurant-manager/restaurant` (manager, returns their application or `null`)
- `POST /restaurant-manager/restaurant` (manager, submits details and logo/cover URLs for review)
- `GET /restaurant-manager/dashboard` (approved manager only)
- `GET /restaurant-manager/orders` and `PATCH /restaurant-manager/orders/:orderId/status` (approved manager only; order updates follow the order status lifecycle)
- `GET /restaurant-manager/categories` (manager), `POST /restaurant-manager/categories` (approved manager only; creates a shared category), `GET /restaurant-manager/foods`, `POST /restaurant-manager/foods`, `PUT /restaurant-manager/foods/:foodId`, `DELETE /restaurant-manager/foods/:foodId`
- `GET /restaurants` (public, approved restaurants only)
- `GET /v1/admin/restaurants` and `PUT /v1/admin/restaurants/:id/status` (admin)

Delivery partner endpoints require a delivery-partner JWT. The dashboard endpoint returns a `success` and `data` envelope with `completedDeliveries`, `availabilityStatus`, and `recentTrips`. Available orders includes only ready, unassigned orders and acceptance is atomic. Profile routes expose account and vehicle information and allow changing online/offline availability.
