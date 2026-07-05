"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "../../../lib/auth/current-user";
import { getCustomerBooking, updateCustomerBookingCompletion } from "../../../lib/bookings/repository";
import { uploadBookingDocument, validateBookingDocument } from "../../../lib/bookings/documents";
import { customerBookingCompletionInputFromForm, validateCustomerBookingCompletionInput } from "../../../lib/bookings/validation";

export type BookingActionState = { errors: string[] };

export async function completeBookingAction(bookingId: string, _state: BookingActionState, formData: FormData): Promise<BookingActionState> {
  const user = await requireRole("customer");
  const booking = await getCustomerBooking(user.id, bookingId);
  if (!booking) return { errors: ["Booking tidak ditemukan."] };

  const input = customerBookingCompletionInputFromForm(formData);
  const errors = validateCustomerBookingCompletionInput(input, booking);
  for (const file of [input.ktpDocument, input.kkDocument]) {
    if (!file) continue;
    const error = validateBookingDocument(file);
    if (error) errors.push(error);
  }
  if (errors.length > 0) return { errors };

  const ktpDocumentKey = input.ktpDocument
    ? await uploadBookingDocument({ bookingId, kind: "ktp", file: input.ktpDocument })
    : booking.ktpDocumentKey ?? undefined;
  const kkDocumentKey = input.kkDocument
    ? await uploadBookingDocument({ bookingId, kind: "kk", file: input.kkDocument })
    : booking.kkDocumentKey ?? undefined;

  await updateCustomerBookingCompletion({ customerId: user.id, bookingId, data: { ...input, ktpDocumentKey, kkDocumentKey } });
  revalidatePath(`/dashboard/bookings/${bookingId}`);
  redirect(`/dashboard/bookings/${bookingId}`);
}
