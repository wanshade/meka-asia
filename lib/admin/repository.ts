import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../../db/schema";
import { bookings, users } from "../../db/schema";
import { isAppRole } from "./roles";
import type { AppRole } from "../auth/current-user";

let adminDb: NodePgDatabase<typeof schema> | null = null;

export { isAppRole };

function getAdminDb() {
  if (adminDb) return adminDb;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required for PostgreSQL access.");

  adminDb = drizzle(new Pool({ connectionString }), { schema });
  return adminDb;
}

export async function listUsers() {
  return getAdminDb()
    .select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt })
    .from(users)
    .orderBy(desc(users.createdAt));
}

export async function updateUserRole(userId: string, role: AppRole) {
  const [user] = await getAdminDb()
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();
  return user ?? null;
}

export async function listAdminBookings() {
  return getAdminDb().select().from(bookings).orderBy(desc(bookings.createdAt));
}

export async function listSalesUsers() {
  return getAdminDb()
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(eq(users.role, "sales"))
    .orderBy(users.name);
}

export function adminBookingAssignmentFromForm(formData: FormData) {
  const bookingId = String(formData.get("bookingId") ?? "").trim();
  const assignedSalesId = String(formData.get("assignedSalesId") ?? "").trim();
  return { bookingId, assignedSalesId: assignedSalesId || null };
}

export async function updateBookingAssignment(bookingId: string, assignedSalesId: string | null) {
  if (!bookingId) return null;

  if (assignedSalesId) {
    const [salesUser] = await getAdminDb()
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, assignedSalesId), eq(users.role, "sales")))
      .limit(1);
    if (!salesUser) return null;
  }

  const [booking] = await getAdminDb()
    .update(bookings)
    .set({ assignedSalesId, updatedAt: new Date() })
    .where(eq(bookings.id, bookingId))
    .returning();
  return booking ?? null;
}
