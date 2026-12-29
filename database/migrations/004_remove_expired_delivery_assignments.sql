BEGIN;

UPDATE delivery_assignments
SET assigned_by = (
  SELECT osh.changed_by
  FROM order_status_history osh
  WHERE osh.order_id = delivery_assignments.order_id
    AND osh.status IN ('accepted', 'ready')
    AND osh.changed_by IS NOT NULL
  ORDER BY osh.created_at DESC
  LIMIT 1
)
WHERE delivery_assignments.assigned_by IS NULL
  AND delivery_assignments.status <> 'expired'
  AND EXISTS (
    SELECT 1
    FROM order_status_history osh
    WHERE osh.order_id = delivery_assignments.order_id
      AND osh.status IN ('accepted', 'ready')
      AND osh.changed_by IS NOT NULL
  );

DELETE FROM delivery_assignments
WHERE status = 'expired';

ALTER TABLE delivery_assignments
  DROP CONSTRAINT IF EXISTS delivery_assignments_status_check;

ALTER TABLE delivery_assignments
  ADD CONSTRAINT delivery_assignments_status_check
  CHECK (
    status IN (
      'assigned',
      'offered',
      'accepted',
      'rejected',
      'picked_up',
      'delivered',
      'cancelled'
    )
  );

COMMIT;
