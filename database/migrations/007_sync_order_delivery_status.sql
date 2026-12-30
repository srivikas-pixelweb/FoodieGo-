BEGIN;

-- Delivery progress used to be stored only on delivery_assignments.
-- Bring existing orders in line with their latest delivery status.
UPDATE orders o
SET status = CASE
    WHEN EXISTS (
      SELECT 1
      FROM delivery_assignments da
      WHERE da.order_id = o.id AND da.status = 'delivered'
    ) THEN 'delivered'
    ELSE 'out_for_delivery'
  END
WHERE o.status IN ('accepted', 'preparing', 'ready', 'out_for_delivery')
  AND EXISTS (
    SELECT 1
    FROM delivery_assignments da
    WHERE da.order_id = o.id AND da.status IN ('picked_up', 'delivered')
  );

COMMIT;
