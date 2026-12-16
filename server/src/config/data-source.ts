import "reflect-metadata";

import dotenv from "dotenv";
import pg from "pg";
import { DataSource } from "typeorm";

import { Budget, Category, Transaction, User, UserOtp } from "@/modals/index.js";

dotenv.config();

// NUMERIC (amounts, SUM(...)) as JS numbers, and DATE as plain "YYYY-MM-DD"
// strings instead of Date objects at local midnight. Applies to raw results too.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (value) => parseFloat(value));
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

const ssl = process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false;

/**
 * TypeORM connection. The tables, enum, checks and the default-categories
 * trigger are owned by database/*.sql, so TypeORM never changes the schema
 * (synchronize: false); the entities only map onto it.
 */
export const AppDataSource = new DataSource({
  type: "postgres",
  ...(process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST ?? "localhost",
        port: Number(process.env.DB_PORT ?? 5432),
        username: process.env.DB_USER ?? "postgres",
        password: process.env.DB_PASSWORD ?? "postgres",
        database: process.env.DB_NAME ?? "expense_tracker",
      }),
  ssl,
  entities: [User, Category, Transaction, Budget, UserOtp],
  synchronize: false,
  logging: process.env.DB_LOGGING === "true" ? ["query", "error"] : ["error"],
});

/** True when the database answers a trivial query. */
export async function testConnection(): Promise<boolean> {
  try {
    const [row] = await AppDataSource.query(`SELECT NOW() AS current_time`);
    console.log("PostgreSQL connected successfully:", row?.current_time);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error";
    console.error("PostgreSQL connection failed:", message);
    return false;
  }
}

/** Opens the TypeORM connection once; later calls reuse it. */
export async function initializeDataSource(): Promise<DataSource> {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
    console.log("TypeORM data source initialized");
  }
  return AppDataSource;
}
