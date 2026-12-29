BEGIN;

ALTER TABLE carts
  ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT FALSE;

DELETE FROM carts c
WHERE NOT EXISTS (
  SELECT 1
  FROM cart_items ci
  WHERE ci.cart_id = c.id
);

WITH single_carts AS (
  SELECT customer_id
  FROM carts
  GROUP BY customer_id
  HAVING COUNT(*) = 1
)
UPDATE carts c
SET is_active = TRUE
FROM single_carts
WHERE c.customer_id = single_carts.customer_id;

CREATE UNIQUE INDEX idx_carts_one_active_per_customer
  ON carts(customer_id)
  WHERE is_active;

COMMIT;
