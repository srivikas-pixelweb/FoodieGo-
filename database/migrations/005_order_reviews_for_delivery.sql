BEGIN;

ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS delivery_partner_id UUID
    REFERENCES delivery_partner_profiles(user_id),
  ADD COLUMN IF NOT EXISTS delivery_rating INT
    CHECK (delivery_rating BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS delivery_comment TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

DO $$
BEGIN
  ALTER TABLE reviews
    ADD CONSTRAINT reviews_delivery_rating_partner_check
    CHECK ((delivery_partner_id IS NULL) = (delivery_rating IS NULL));
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_reviews_restaurant_created
  ON reviews(restaurant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reviews_delivery_partner_created
  ON reviews(delivery_partner_id, created_at DESC)
  WHERE delivery_partner_id IS NOT NULL;

COMMIT;
