BEGIN;

-- Each order keeps its own copy of the delivery address, so later edits to
-- the customer's saved address do not change existing orders.
-- Columns stay nullable so an API version that does not write them yet can
-- still create orders; readers fall back to the linked address row.
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS delivery_address_line TEXT,
  ADD COLUMN IF NOT EXISTS delivery_city VARCHAR(100),
  ADD COLUMN IF NOT EXISTS delivery_pincode VARCHAR(10);

UPDATE orders o
SET delivery_address_line = a.address_line,
    delivery_city = a.city,
    delivery_pincode = a.pincode
FROM addresses a
WHERE a.id = o.address_id
  AND o.delivery_address_line IS NULL;

COMMIT;
