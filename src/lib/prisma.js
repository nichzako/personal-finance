// =============================================================
// Prisma Client Singleton with Turso (libSQL) Adapter
// Supports both local SQLite (dev) and Turso cloud (production)
// =============================================================

import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const globalForPrisma = globalThis;

function createPrismaClient() {
  // If TURSO_DATABASE_URL is set, use Turso cloud adapter
  // Otherwise fall back to regular Prisma (local SQLite via DATABASE_URL)
  if (process.env.TURSO_DATABASE_URL) {
    const libsql = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    const adapter = new PrismaLibSQL(libsql);
    return new PrismaClient({ adapter });
  }

  // Local development — uses DATABASE_URL="file:./dev.db"
  return new PrismaClient();
}

/** @type {import('@prisma/client').PrismaClient} */
const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export { prisma };
