# Database design

The initial relational model includes users, addresses, restaurants, foods, carts and cart items, orders and order items, payments, reviews, and deliveries. Use UUID primary keys, foreign keys for relationships, timestamps for lifecycle records, and numeric columns for currency amounts. Store role and lifecycle values as constrained text or PostgreSQL enums, and index common lookups such as restaurant foods and orders by customer/status.

Schema changes belong in `database/migrations/`; development fixtures belong in `database/seeds/`.
