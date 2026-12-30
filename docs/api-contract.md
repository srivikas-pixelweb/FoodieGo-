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
- `GET /v1/delivery/dashboard` (authenticated delivery partner; completed count, availability, active delivery, and up to five recent delivered trips)
- `GET /v1/delivery/available-orders` and `POST /v1/delivery/available-orders/:assignmentId/accept`
- `PATCH /v1/delivery/deliveries/:orderId/status` (delivery partner advances their assignment from `accepted` to `picked_up` to `delivered`)
- `GET /v1/delivery/profile`, `PUT /v1/delivery/profile`, and `PATCH /v1/delivery/profile/availability`
- `GET /v1/orders/:id/tracking` (customer; returns the caller-owned order summary, restaurant status, delivery assignment status, and assigned partner contact when available)

The `/restaurants/categories` endpoint returns the shared category records with counts of available foods from approved restaurants. `/restaurants/foods` returns available foods for approved restaurants, including category and restaurant display fields.

Cart endpoints require a customer JWT. `GET /cart` returns the customer's items. A customer can have items from only one restaurant in the active cart. `POST /cart/items` accepts `{ "foodId": "<uuid>", "quantity": 1 }` and adds the quantity only if the food is available at an approved restaurant. If the cart contains items from another restaurant, the endpoint returns `409` with code `CART_RESTAURANT_CONFLICT`; retrying with `"replaceCart": true` removes items from other restaurants and adds the selected item atomically, preserving any items already in the selected restaurant's cart. Legacy carts containing multiple restaurants remain intact until the customer confirms a restaurant switch. `PATCH /cart/items/:foodId` accepts `{ "quantity": 2 }`; setting quantity to `0` removes that item. `DELETE /cart/items/:foodId` removes it. Responses return the updated item list; prices and display details are loaded from the database, not accepted from the client. The schema stores restaurant-specific carts in `carts` and their food quantities in `cart_items`.

The `/restaurants/:id` detail/menu route remains planned.

Restaurant manager registration and review:

- `GET /restaurant-manager/restaurant` (manager, returns their application or `null`)
- `POST /restaurant-manager/restaurant` (manager, submits details and logo/cover URLs for review)
- `GET /restaurant-manager/dashboard` (approved manager only)
- `GET /restaurant-manager/orders` and `PATCH /restaurant-manager/orders/:orderId/status` (manager; order updates follow the order status lifecycle, and accepting an order requires an approved restaurant)
- `GET /restaurant-manager/categories` (manager), `POST /restaurant-manager/categories` (approved manager only; creates a shared category), `GET /restaurant-manager/foods`, `POST /restaurant-manager/foods`, `PUT /restaurant-manager/foods/:foodId`, `DELETE /restaurant-manager/foods/:foodId`
- `GET /restaurants` (public, approved restaurants only)
- `GET /v1/admin/restaurants` and `PUT /v1/admin/restaurants/:id/status` (admin)

Delivery partner endpoints require a delivery-partner JWT. The dashboard endpoint returns a `success` and `data` envelope with `completedDeliveries`, `availabilityStatus`, `activeDelivery`, and `recentTrips`. Available orders include `hasActiveDelivery` and may include accepted, preparing, or ready orders with an active offer and its `assignmentId`; acceptance targets that assignment and the authenticated delivery partner atomically, leaving the restaurant's order status unchanged. Other active offers remain unaccepted while a partner has an active delivery; the available-orders page shows an active-delivery summary instead of actionable order cards until the delivery is complete. Delivery partners update their own assignment status through `PATCH /v1/delivery/deliveries/:orderId/status` with `{ "status": "picked_up" }` and then `{ "status": "delivered" }`. Only the assigned partner can advance these transitions, and pickup can be marked only after the restaurant's order status is `ready`. Restaurant managers own the order lifecycle through `accepted`, `preparing`, and `ready`; their status updates do not modify delivery assignments. Profile routes expose account and vehicle information and allow changing online/offline availability.

Customer tracking requires a customer JWT and verifies that the requested order belongs to that customer. It returns the restaurant's current order status, an overall customer-facing status, the latest assigned delivery partner's status and name/phone when available, and the order items and total. The overall status reports `out_for_delivery` when the delivery partner has picked up the order and `delivered` when delivery is complete. The delivery status endpoint also saves these as the order's own status, so restaurant and admin views match. The customer order list uses the same overall status. The tracking page refreshes this data periodically and does not expose a live map or estimated arrival time.
