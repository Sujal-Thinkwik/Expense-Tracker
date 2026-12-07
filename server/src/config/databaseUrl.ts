import "dotenv/config";

/**
 * Builds the PostgreSQL connection string from the individual DB_* variables,
 * unless DATABASE_URL is set explicitly.
 */
export function getDatabaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const user = encodeURIComponent(process.env.DB_USER ?? "postgres");
  const password = encodeURIComponent(process.env.DB_PASSWORD ?? "postgres");
  const host = process.env.DB_HOST ?? "localhost";
  const port = process.env.DB_PORT ?? "5432";
  const database = process.env.DB_NAME ?? "expense_tracker";
  const ssl = process.env.DB_SSL === "true" ? "?sslmode=no-verify" : "";

  return `postgresql://${user}:${password}@${host}:${port}/${database}${ssl}`;
}
