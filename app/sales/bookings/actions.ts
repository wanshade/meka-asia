"use server";

import { redirect } from "next/navigation";
import { requireRole } from "../../../lib/auth/current-user";
import { createSalesBookingDraft, findCustomerByEmail } from "../../../lib/bookings/repository";
import { salesBookingDraftInputFromForm, validateSalesBookingDraftInput } from "../../../lib/bookings/validation";

export type SalesBookingActionState = { errors: string[] };

export async function createSalesBookingAction(_state: SalesBookingActionState, formData: FormData): Promise<SalesBookingActionState> {
  const user = await requireRole("sales");
  const input = salesBookingDraftInputFromForm(formData);
  const errors = validateSalesBookingDraftInput(input);
  if (errors.length > 0) return { errors };

  const customer = await findCustomerByEmail(input.customerEmail);
  if (!customer) return { errors: ["Customer dengan email tersebut tidak ditemukan."] };
  if (customer.role !== "customer") return { errors: ["Email tersebut bukan akun customer."] };

  const booking = await createSalesBookingDraft({
    salesId: user.id,
    customerId: customer.id,
    projectId: input.projectId,
    note: input.note,
  });
  redirect(`/sales/bookings/${booking.id}`);
}
