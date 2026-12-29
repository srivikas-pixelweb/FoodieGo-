BEGIN;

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
      'expired',
      'picked_up',
      'delivered',
      'cancelled'
    )
  );

ALTER TABLE delivery_assignments
  ADD COLUMN expires_at TIMESTAMPTZ,
  ADD CONSTRAINT delivery_assignments_offer_expiry_check
    CHECK (status <> 'offered' OR expires_at IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_delivery_assignments_partner_offers
  ON delivery_assignments(delivery_partner_id, assigned_at)
  WHERE status = 'offered';

CREATE INDEX IF NOT EXISTS idx_delivery_assignments_offer_expiry
  ON delivery_assignments(expires_at)
  WHERE status = 'offered';

COMMIT;
