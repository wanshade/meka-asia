"use server";

import { revalidatePath } from "next/cache";
import { adminBookingAssignmentFromForm, updateBookingAssignment } from "../../../lib/admin/repository";
import { requireRole } from "../../../lib/auth/current-user";

export async function updateAdminBookingAssignmentAction(formData: FormData) {
  await requireRole("admin");

  const { bookingId, assignedSalesId } = adminBookingAssignmentFromForm(formData);
  if (!bookingId) return;

  await updateBookingAssignment(bookingId, assignedSalesId);
  revalidatePath("/admin/bookings");
}
