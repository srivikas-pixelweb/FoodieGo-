import pool from "../../config/db";

export interface AddressData {
  addressLine: string;
  city: string;
  pincode: string;
  latitude: number | null;
  longitude: number | null;
}

const addressColumns = `id, address_line AS "addressLine", city, pincode,
  latitude, longitude`;

export const findCurrentAddress = async (userId: string) => {
  const result = await pool.query(
    `SELECT ${addressColumns}
     FROM addresses
     WHERE user_id = $1
     ORDER BY id
     LIMIT 1`,
    [userId]
  );

  return result.rows[0] ?? null;
};

export const saveCurrentAddress = async (
  userId: string,
  address: AddressData
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT pg_advisory_xact_lock(hashtext($1)::bigint)",
      [userId]
    );

    const existingResult = await client.query(
      `SELECT id
       FROM addresses
       WHERE user_id = $1
       ORDER BY id
       LIMIT 1
       FOR UPDATE`,
      [userId]
    );
    const existingId: string | undefined = existingResult.rows[0]?.id;
    let result;

    if (existingId) {
      await client.query(
        "DELETE FROM addresses WHERE user_id = $1 AND id <> $2",
        [userId, existingId]
      );
      result = await client.query(
        `UPDATE addresses
         SET address_line = $1,
             city = $2,
             pincode = $3,
             latitude = $4,
             longitude = $5
         WHERE id = $6
         RETURNING ${addressColumns}`,
        [
          address.addressLine,
          address.city,
          address.pincode,
          address.latitude,
          address.longitude,
          existingId,
        ]
      );
    } else {
      result = await client.query(
        `INSERT INTO addresses
           (user_id, address_line, city, pincode, latitude, longitude)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING ${addressColumns}`,
        [
          userId,
          address.addressLine,
          address.city,
          address.pincode,
          address.latitude,
          address.longitude,
        ]
      );
    }

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
