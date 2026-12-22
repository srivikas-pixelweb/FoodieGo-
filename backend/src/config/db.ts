
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on("connect", () => {
  console.log("PostgreSQL connection established");
});

pool.on("error", (error: Error) => {
  console.error("Unexpected database error:", error.message);
});

export default pool;
