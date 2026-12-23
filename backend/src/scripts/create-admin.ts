import bcrypt from "bcrypt";
import { z } from "zod";
import pool from "../config/db";

const adminInputSchema = z.object({
  name: z.string().trim().min(3),
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  phone: z.string().trim().min(10),
  password: z.string().min(8),
});

const main = async () => {
  const input = adminInputSchema.safeParse({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    phone: process.env.ADMIN_PHONE,
    password: process.env.ADMIN_PASSWORD,
  });

  if (!input.success) {
    throw new Error(
      "Set ADMIN_NAME (3+ characters), ADMIN_EMAIL, ADMIN_PHONE (10+ characters), and ADMIN_PASSWORD (8+ characters)."
    );
  }

  const { name, email, phone, password } = input.data;
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;
    await client.query("SELECT pg_advisory_xact_lock($1::bigint)", [84720163]);

    const existingAdmin = await client.query(
      "SELECT id FROM users WHERE role = $1 LIMIT 1",
      ["admin"]
    );

    if (existingAdmin.rows.length > 0) {
      await client.query("COMMIT");
      transactionStarted = false;
      console.log("An admin account already exists; no account was created.");
      return;
    }

    const existingEmail = await client.query(
      "SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [email]
    );

    if (existingEmail.rows.length > 0) {
      throw new Error(
        "ADMIN_EMAIL already belongs to another account. Choose a different email."
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await client.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)`,
      [name, email, phone, passwordHash, "admin"]
    );

    await client.query("COMMIT");
    transactionStarted = false;
    console.log("Admin account created successfully.");
  } catch (error: unknown) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

main().catch((error: unknown) => {
  console.error(
    "Admin account creation failed:",
    error instanceof Error ? error.message : error
  );
  process.exitCode = 1;
});
