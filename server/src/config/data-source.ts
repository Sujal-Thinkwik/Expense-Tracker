import "reflect-metadata";

import dotenv from "dotenv";
import { DataSource } from "typeorm";

import { Budget, Category, Transaction, User } from "../entities/index.js";

dotenv.config();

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
  entities: [User, Category, Transaction, Budget],
  synchronize: false,
  logging: process.env.DB_LOGGING === "true" ? ["query", "error"] : ["error"],
});

/** Opens the TypeORM connection once; later calls reuse it. */
export async function initializeDataSource(): Promise<DataSource> {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
    console.log("TypeORM data source initialized");
  }
  return AppDataSource;
}
