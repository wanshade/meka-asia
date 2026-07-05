import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type AppDb = NodePgDatabase<typeof schema>;

let pool: Pool | undefined;
let dbClient: AppDb | undefined;

function getDb(): AppDb {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for PostgreSQL access.");
  }

  pool ??= new Pool({ connectionString });
  dbClient ??= drizzle(pool, { schema });
  return dbClient;
}

export const db = new Proxy({} as AppDb, {
  get(_target, property, receiver) {
    const value = Reflect.get(getDb(), property, receiver);
    return typeof value === "function" ? value.bind(getDb()) : value;
  },
});
