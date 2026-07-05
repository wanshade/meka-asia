import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { projects, projectSeedRows } from "../db/schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");

const pool = new Pool({ connectionString });
const db = drizzle(pool);

await db.insert(projects).values([...projectSeedRows]).onConflictDoNothing();
await pool.end();
