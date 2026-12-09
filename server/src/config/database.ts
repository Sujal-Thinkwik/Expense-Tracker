import dotenv from "dotenv";
import pg, { type QueryResultRow } from "pg";

dotenv.config();

const { Pool, types } = pg;

// By default pg returns NUMERIC (money) as a string, and DATE as a JS Date at
// local midnight (which can shift the day). Return them as a plain number and
// a "YYYY-MM-DD" string instead, so queries don't need casts.
types.setTypeParser(types.builtins.NUMERIC, (value) => parseFloat(value));
types.setTypeParser(types.builtins.DATE, (value) => value);

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      host: process.env.DB_HOST ?? "localhost",
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? "postgres",
      password: process.env.DB_PASSWORD ?? "postgres",
      database: process.env.DB_NAME ?? "expense_tracker",
      ssl:
        process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
    });

/** Runs a parameterised SQL query ($1, $2, ...) and returns the result. */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  return pool.query<T>(text, params);
}

export async function testConnection(): Promise<boolean> {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");
    console.log(
      "PostgreSQL connected successfully:",
      result.rows[0]?.current_time,
    );
    return true;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown database error";
    console.error("PostgreSQL connection failed:", message);
    return false;
  }
}

export default pool;
