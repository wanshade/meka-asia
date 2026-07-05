import "dotenv/config";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { users } from "../db/schema";
import { hashPassword } from "../lib/auth/password";

type AdminEnv = Record<string, string | undefined>;

type AdminInput = {
  connectionString: string;
  name: string;
  email: string;
  password: string;
};

export function adminInputFromEnv(env: AdminEnv): AdminInput {
  const name = env.ADMIN_NAME;
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  const connectionString = env.DATABASE_URL;

  if (!connectionString) throw new Error("DATABASE_URL is required.");
  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required.");
  }
  if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");

  return { connectionString, name, email, password };
}

export async function createAdmin(env: AdminEnv = process.env): Promise<void> {
  const { connectionString, name, email, password } = adminInputFromEnv(env);
  const pool = new Pool({ connectionString });
  const db = drizzle(pool);

  try {
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing) {
      await db.update(users).set({ role: "admin", updatedAt: new Date() }).where(eq(users.id, existing.id));
    } else {
      await db.insert(users).values({
        id: randomUUID(),
        name,
        email,
        passwordHash: await hashPassword(password),
        role: "admin",
      });
    }
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await createAdmin();
}
