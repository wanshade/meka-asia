import Link from "next/link";
import { DataCard } from "../../../components/dashboard/DataCard";
import { EmptyState } from "../../../components/dashboard/EmptyState";
import { StatusBadge } from "../../../components/dashboard/StatusBadge";
import { requireRole } from "../../../lib/auth/current-user";
import { listSalesBookings } from "../../../lib/bookings/repository";

export default async function SalesBookingsPage() {
  await requireRole("sales", "admin");
  const bookings = await listSalesBookings();

  return (
    <DataCard title="Booking Customer" action={<Link href="/sales/bookings/new" className="inline-flex min-h-11 items-center rounded-xl bg-[#024ad8] px-4 text-sm font-semibold text-white">Buat Booking</Link>}>
      {bookings.length > 0 ? (
        <div className="grid gap-3">
          {bookings.map((booking) => (
            <Link key={booking.id} href={`/sales/bookings/${booking.id}`} className="block rounded-xl border border-[#dedfd8] p-5 transition hover:border-[#024ad8] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#024ad8]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="font-semibold">{booking.fullName ?? "Data customer belum lengkap"}</div>
                  <div className="mt-1 text-sm text-[#62635d]">{booking.phone ?? "Menunggu customer melengkapi data"}</div>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada booking" body="Buat booking untuk email customer agar mereka bisa melengkapi pengajuan." action={<Link href="/sales/bookings/new" className="inline-flex min-h-11 items-center rounded-xl bg-[#024ad8] px-4 text-sm font-semibold text-white">Buat Booking</Link>} />
      )}
    </DataCard>
  );
}
