import { notFound } from "next/navigation";
import { DataCard } from "../../../../components/dashboard/DataCard";
import { StatusBadge } from "../../../../components/dashboard/StatusBadge";
import { CompletionForm } from "./CompletionForm";
import { requireRole } from "../../../../lib/auth/current-user";
import { getCustomerBooking } from "../../../../lib/bookings/repository";

export default async function CustomerBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("customer");
  const { id } = await params;
  const booking = await getCustomerBooking(user.id, id);
  if (!booking) notFound();

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <DataCard title={booking.fullName ?? "Lengkapi Data Booking"} action={<StatusBadge status={booking.status} />}>
        <dl className="grid gap-4 text-sm text-[#62635d]">
          <div>
            <dt>Nomor HP</dt>
            <dd className="mt-1 font-medium text-[#151515]">{booking.phone ?? "Belum diisi"}</dd>
          </div>
          <div>
            <dt>Alamat</dt>
            <dd className="mt-1 font-medium text-[#151515]">{booking.address ?? "Belum diisi"}</dd>
          </div>
          <div>
            <dt>Dokumen</dt>
            <dd className="mt-1 font-medium text-[#151515]">{booking.ktpDocumentKey && booking.kkDocumentKey ? "KTP dan KK sudah diunggah" : "KTP dan KK perlu diunggah"}</dd>
          </div>
        </dl>
      </DataCard>
      <DataCard title="Data Pengajuan">
        <CompletionForm booking={booking} />
      </DataCard>
    </section>
  );
}
