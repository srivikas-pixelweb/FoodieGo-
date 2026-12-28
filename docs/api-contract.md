# API contract

Base URL: `http://localhost:5000/api`

JSON requests and responses use `Content-Type: application/json`. Authenticated requests send `Authorization: Bearer <token>`.

Initial endpoint groups:

- `POST /auth/register`, `POST /auth/login`
- `GET /restaurants`, `GET /restaurants/:id`, `GET /restaurants/:id/foods`
- `GET /restaurants/categories`, `GET /restaurants/foods`
- `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:foodId`, `DELETE /cart/items/:foodId`
- `POST /orders`, `GET /orders`, `GET /orders/:id`
- `GET /owner/orders`, `PATCH /owner/orders/:id/status`
- `GET /delivery/deliveries`, `PATCH /delivery/deliveries/:id/status`
- `GET /v1/delivery/dashboard` (authenticated delivery partner; completed count, availability, and up to five recent delivered trips)
- `GET /v1/delivery/available-orders` and `POST /v1/delivery/available-orders/:orderId/accept`
- `GET /v1/delivery/profile`, `PUT /v1/delivery/profile`, and `PATCH /v1/delivery/profile/availability`

The `/restaurants/categories` endpoint returns the shared category records with counts of available foods from approved restaurants. `/restaurants/foods` returns available foods for approved restaurants, including category and restaurant display fields.

Cart endpoints require a customer JWT. `GET /cart` returns the customer's items. A customer can have items from only one restaurant in the active cart. `POST /cart/items` accepts `{ "foodId": "<uuid>", "quantity": 1 }` and adds the quantity only if the food is available at an approved restaurant. If the cart contains items from another restaurant, the endpoint returns `409` with code `CART_RESTAURANT_CONFLICT`; retrying with `"replaceCart": true` removes items from other restaurants and adds the selected item atomically, preserving any items already in the selected restaurant's cart. Legacy carts containing multiple restaurants remain intact until the customer confirms a restaurant switch. `PATCH /cart/items/:foodId` accepts `{ "quantity": 2 }`; setting quantity to `0` removes that item. `DELETE /cart/items/:foodId` removes it. Responses return the updated item list; prices and display details are loaded from the database, not accepted from the client. The schema stores restaurant-specific carts in `carts` and their food quantities in `cart_items`.

The `/restaurants/:id` detail/menu route and customer order and delivery endpoint groups above remain planned.

Restaurant manager registration and review:

- `GET /restaurant-manager/restaurant` (manager, returns their application or `null`)
- `POST /restaurant-manager/restaurant` (manager, submits details and logo/cover URLs for review)
- `GET /restaurant-manager/dashboard` (approved manager only)
- `GET /restaurant-manager/orders` and `PATCH /restaurant-manager/orders/:orderId/status` (approved manager only; order updates follow the order status lifecycle)
- `GET /restaurant-manager/categories` (manager), `POST /restaurant-manager/categories` (approved manager only; creates a shared category), `GET /restaurant-manager/foods`, `POST /restaurant-manager/foods`, `PUT /restaurant-manager/foods/:foodId`, `DELETE /restaurant-manager/foods/:foodId`
- `GET /restaurants` (public, approved restaurants only)
- `GET /v1/admin/restaurants` and `PUT /v1/admin/restaurants/:id/status` (admin)

Delivery partner endpoints require a delivery-partner JWT. The dashboard endpoint returns a `success` and `data` envelope with `completedDeliveries`, `availabilityStatus`, and `recentTrips`. Available orders includes only ready, unassigned orders and acceptance is atomic. Profile routes expose account and vehicle information and allow changing online/offline availability.
