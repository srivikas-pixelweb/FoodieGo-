BEGIN;

ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE users
  ADD CONSTRAINT users_role_check
  CHECK (
    role IN (
      'customer',
      'admin',
      'delivery',
      'restaurant_manager',
      'restaurant_owner',
      'delivery_partner'
    )
  );

COMMIT;
