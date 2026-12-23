import pool from "../../config/db";

interface CreateUserData {
  fullName: string;
  email: string;
  phone: string;
  role: "customer" | "delivery" | "restaurant_manager";
  passwordHash: string;
}

export const findUserByEmail = async (email: string) => {
  const result = await pool.query(
    "SELECT id, email FROM users WHERE email = $1",
    [email]
  );

  return result.rows[0];
};

export const findLoginUserByEmail = async (email: string) => {
  const result = await pool.query(
    `SELECT id, name, email, phone, role, password_hash
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0];
};

export const findUserById = async (userId: string) => {
  const result = await pool.query(
    `SELECT id, name, email, phone, role
     FROM users
     WHERE id = $1`,
    [userId]
  );

  return result.rows[0];
};

export const createUser = async (user: CreateUserData) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO users
        (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, phone, role, created_at`,
      [
        user.fullName,
        user.email,
        user.phone,
        user.passwordHash,
        user.role,
      ]
    );
    const createdUser = result.rows[0];

    if (user.role === "delivery") {
      await client.query(
        `INSERT INTO delivery_partner_profiles (user_id)
         VALUES ($1)`,
        [createdUser.id]
      );
    }

    await client.query("COMMIT");
    return createdUser;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateUserProfile = async (
  userId: string,
  user: { name: string; email: string; phone: string }
) => {
  const result = await pool.query(
    `UPDATE users
     SET name = $1, email = $2, phone = $3
     WHERE id = $4
     RETURNING id, name, email, phone, role`,
    [user.name, user.email, user.phone, userId]
  );

  return result.rows[0];
};