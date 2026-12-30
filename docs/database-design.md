# Database design

The initial relational model includes users, addresses, restaurants, foods, carts and cart items, orders and order items, payments, reviews, and deliveries. Use UUID primary keys, foreign keys for relationships, timestamps for lifecycle records, and numeric columns for currency amounts. Store role and lifecycle values as constrained text or PostgreSQL enums, and index common lookups such as restaurant foods and orders by customer/status.

Restaurant manager applications are stored in `restaurants`; the manager's logo and cover image URLs are stored in `restaurant_documents` as `logo` and `cover` records. The restaurant status moves through pending, approved, or rejected review, and customer listings include approved restaurants only.

Categories are shared records rather than restaurant-owned data. Food items belong to one restaurant and may reference a shared category; public menus expose only available foods from approved restaurants.

Orders store a copy of the delivery address (`delivery_address_line`, `delivery_city`, `delivery_pincode`) taken when the order is placed. Editing a saved address in `addresses` does not change existing orders.

Schema changes belong in `database/migrations/`; development fixtures belong in `database/seeds/`.
