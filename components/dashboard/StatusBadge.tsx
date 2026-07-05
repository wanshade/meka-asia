import type { bookings } from "../../db/schema";

type BookingStatus = typeof bookings.$inferSelect.status;

export const bookingStatusLabels: Record<BookingStatus, string> = {
  new: "Baru",
  contacted: "Dihubungi",
  site_visit: "Survey Lokasi",
  reserved: "Reserved",
  rejected: "Ditolak",
  cancelled: "Dibatalkan",
};

export const bookingStatusStyles: Record<BookingStatus, string> = {
  new: "border-blue-200 bg-blue-50 text-blue-700",
  contacted: "border-amber-200 bg-amber-50 text-amber-700",
  site_visit: "border-purple-200 bg-purple-50 text-purple-700",
  reserved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
  cancelled: "border-slate-200 bg-slate-50 text-slate-700",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full border px-2.5 text-xs font-semibold ${bookingStatusStyles[status]}`}>
      {bookingStatusLabels[status]}
    </span>
  );
}
