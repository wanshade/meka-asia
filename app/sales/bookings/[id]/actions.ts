"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "../../../../lib/auth/current-user";
import { addBookingNote, updateBookingStatus } from "../../../../lib/bookings/repository";

const allowedStatuses = ["new", "contacted", "site_visit", "reserved", "rejected", "cancelled"] as const;

export async function updateSalesBookingAction(bookingId: string, formData: FormData) {
  const user = await requireRole("sales", "admin");
  const status = String(formData.get("status"));
  if (!allowedStatuses.includes(status as (typeof allowedStatuses)[number])) return;
  await updateBookingStatus(bookingId, status as (typeof allowedStatuses)[number], user.role === "sales" ? user.id : undefined);
  revalidatePath(`/sales/bookings/${bookingId}`);
}

export async function addSalesNoteAction(bookingId: string, formData: FormData) {
  const user = await requireRole("sales", "admin");
  const note = String(formData.get("note") ?? "").trim();
  if (!note) return;
  await addBookingNote(bookingId, user.id, note);
  revalidatePath(`/sales/bookings/${bookingId}`);
}
