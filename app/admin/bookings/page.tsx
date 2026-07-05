import { DataCard } from "../../../components/dashboard/DataCard";
import { EmptyState } from "../../../components/dashboard/EmptyState";
import { FormField } from "../../../components/dashboard/FormField";
import { StatusBadge } from "../../../components/dashboard/StatusBadge";
import { SubmitButton } from "../../../components/dashboard/SubmitButton";
import { dashboardControlClassName } from "../../../components/dashboard/formControls";
import { listAdminBookings, listSalesUsers } from "../../../lib/admin/repository";
import { requireRole } from "../../../lib/auth/current-user";
import { updateAdminBookingAssignmentAction } from "./actions";

export default async function AdminBookingsPage() {
  await requireRole("admin");
  const [bookings, salesUsers] = await Promise.all([listAdminBookings(), listSalesUsers()]);

  return (
    <DataCard title="Semua Booking">
      {bookings.length > 0 ? (
        <div className="grid gap-3">
          {bookings.map((booking) => (
            <article key={booking.id} className="rounded-xl border border-[#dedfd8] p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="font-semibold">{booking.fullName}</div>
                  <div className="mt-1 text-sm text-[#62635d]">{booking.phone}</div>
                </div>
                <StatusBadge status={booking.status} />
              </div>
              <form action={updateAdminBookingAssignmentAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <input type="hidden" name="bookingId" value={booking.id} />
                <div className="flex-1">
                  <FormField label="Sales">
                    <select name="assignedSalesId" defaultValue={booking.assignedSalesId ?? ""} className={dashboardControlClassName}>
                      <option value="">Belum ditugaskan</option>
                      {salesUsers.map((salesUser) => (
                        <option key={salesUser.id} value={salesUser.id}>
                          {salesUser.name} ({salesUser.email})
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>
                <SubmitButton>Simpan</SubmitButton>
              </form>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada booking" body="Semua booking customer akan muncul di sini." />
      )}
    </DataCard>
  );
}
