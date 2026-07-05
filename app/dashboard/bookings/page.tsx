import Link from "next/link";
import { DataCard } from "../../../components/dashboard/DataCard";
import { EmptyState } from "../../../components/dashboard/EmptyState";
import { StatusBadge } from "../../../components/dashboard/StatusBadge";
import { requireRole } from "../../../lib/auth/current-user";
import { listCustomerBookings } from "../../../lib/bookings/repository";

export default async function CustomerBookingsPage() {
  const user = await requireRole("customer");
  const bookings = await listCustomerBookings(user.id);

  return (
    <DataCard title="Booking Saya">
      {bookings.length > 0 ? (
        <div className="grid gap-3">
          {bookings.map((booking) => (
            <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="block rounded-xl border border-[#dedfd8] p-5 transition hover:border-[#024ad8] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#024ad8]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="font-semibold">{booking.fullName ?? "Data booking belum lengkap"}</div>
                  <div className="mt-1 text-sm font-medium text-amber-700">{booking.fullName && booking.phone && booking.address && booking.ktpDocumentKey && booking.kkDocumentKey ? "Data lengkap" : "Perlu dilengkapi"}</div>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada booking" body="Booking akan muncul di sini setelah sales membuat pengajuan untuk email Anda." />
      )}
    </DataCard>
  );
}
