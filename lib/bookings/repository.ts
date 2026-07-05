import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { bookingNotes, bookings, projects, users } from "../../db/schema";
import type { CustomerBookingCompletionInput } from "./validation";

export async function listActiveProjects() {
  return db.select().from(projects).where(eq(projects.active, true)).orderBy(projects.name);
}


export async function findCustomerByEmail(email: string) {
  const [user] = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  return user ?? null;
}

export async function createSalesBookingDraft(input: {
  salesId: string;
  customerId: string;
  projectId: string;
  note?: string;
}) {
  const [booking] = await db
    .insert(bookings)
    .values({
      id: crypto.randomUUID(),
      customerId: input.customerId,
      projectId: input.projectId,
      note: input.note,
      assignedSalesId: input.salesId,
      status: "new",
    })
    .returning();
  return booking;
}

export async function updateCustomerBookingCompletion(input: {
  customerId: string;
  bookingId: string;
  data: CustomerBookingCompletionInput & { ktpDocumentKey?: string; kkDocumentKey?: string };
}) {
  const changes = {
    fullName: input.data.fullName,
    phone: input.data.phone,
    address: input.data.address,
    nik: input.data.nik,
    incomeRange: input.data.incomeRange,
    preferredVisitDate: input.data.preferredVisitDate ?? null,
    note: input.data.note,
    ...(input.data.ktpDocumentKey ? { ktpDocumentKey: input.data.ktpDocumentKey } : {}),
    ...(input.data.kkDocumentKey ? { kkDocumentKey: input.data.kkDocumentKey } : {}),
    updatedAt: new Date(),
  };
  const [booking] = await db
    .update(bookings)
    .set(changes)
    .where(and(eq(bookings.id, input.bookingId), eq(bookings.customerId, input.customerId)))
    .returning();
  return booking ?? null;
}

export async function listCustomerBookings(customerId: string) {
  return db.select().from(bookings).where(eq(bookings.customerId, customerId)).orderBy(desc(bookings.createdAt));
}

export async function getCustomerBooking(customerId: string, bookingId: string) {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.customerId, customerId)))
    .limit(1);
  return booking ?? null;
}

export async function listSalesBookings() {
  return db.select().from(bookings).orderBy(desc(bookings.createdAt));
}

export async function getSalesBooking(bookingId: string) {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  return booking ?? null;
}


export async function updateBookingStatus(
  bookingId: string,
  status: typeof bookings.$inferSelect.status,
  assignedSalesId?: string,
) {
  const changes =
    assignedSalesId === undefined
      ? { status, updatedAt: new Date() }
      : { status, assignedSalesId, updatedAt: new Date() };
  const [booking] = await db
    .update(bookings)
    .set(changes)
    .where(eq(bookings.id, bookingId))
    .returning();
  return booking ?? null;
}

export async function addBookingNote(bookingId: string, authorId: string, note: string) {
  const [row] = await db
    .insert(bookingNotes)
    .values({ id: crypto.randomUUID(), bookingId, authorId, note })
    .returning();
  return row;
}
