import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { getDatabaseUrl } from "./databaseUrl.js";

const adapter = new PrismaPg({ connectionString: getDatabaseUrl() });

export const prisma = new PrismaClient({ adapter });

export async function testConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("PostgreSQL connected successfully (Prisma)");
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error";
    console.error("PostgreSQL connection failed:", message);
    return false;
  }
}

export default prisma;
