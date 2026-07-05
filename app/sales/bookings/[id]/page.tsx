import { notFound } from "next/navigation";
import { DataCard } from "../../../../components/dashboard/DataCard";
import { FormField } from "../../../../components/dashboard/FormField";
import { StatusBadge } from "../../../../components/dashboard/StatusBadge";
import { SubmitButton } from "../../../../components/dashboard/SubmitButton";
import { dashboardControlClassName, dashboardTextareaClassName } from "../../../../components/dashboard/formControls";
import { requireRole } from "../../../../lib/auth/current-user";
import { getSalesBooking } from "../../../../lib/bookings/repository";
import { getBookingDocumentUrl } from "../../../../lib/bookings/documents";
import { addSalesNoteAction, updateSalesBookingAction } from "./actions";

const statuses = ["new", "contacted", "site_visit", "reserved", "rejected", "cancelled"];

export default async function SalesBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("sales", "admin");
  const { id } = await params;
  const booking = await getSalesBooking(id);
  if (!booking) notFound();
  const [ktpDocumentUrl, kkDocumentUrl] = await Promise.all([
    booking.ktpDocumentKey ? getBookingDocumentUrl(booking.ktpDocumentKey) : null,
    booking.kkDocumentKey ? getBookingDocumentUrl(booking.kkDocumentKey) : null,
  ]);

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <DataCard title={booking.fullName ?? "Data customer belum lengkap"} action={<StatusBadge status={booking.status} />}>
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
            <dt>Catatan</dt>
            <dd className="mt-1 font-medium text-[#151515]">{booking.note ?? "-"}</dd>
          </div>
          <div>
            <dt>Dokumen</dt>
            <dd className="mt-2 flex flex-wrap gap-2 font-medium text-[#151515]">
              {ktpDocumentUrl ? <a className="rounded-full border border-[#dedfd8] px-3 py-2 text-[#024ad8]" href={ktpDocumentUrl}>Download KTP</a> : <span>KTP belum diunggah</span>}
              {kkDocumentUrl ? <a className="rounded-full border border-[#dedfd8] px-3 py-2 text-[#024ad8]" href={kkDocumentUrl}>Download KK</a> : <span>KK belum diunggah</span>}
            </dd>
          </div>
        </dl>
      </DataCard>
      <aside className="space-y-4">
        <DataCard title="Update Status">
          <form action={updateSalesBookingAction.bind(null, booking.id)} className="space-y-4">
            <FormField label="Status">
              <select name="status" defaultValue={booking.status} className={dashboardControlClassName}>
                {statuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </FormField>
            <SubmitButton>Update Status</SubmitButton>
          </form>
        </DataCard>
        <DataCard title="Catatan Follow-up">
          <form action={addSalesNoteAction.bind(null, booking.id)} className="space-y-4">
            <FormField label="Catatan Follow-up">
              <textarea name="note" required className={dashboardTextareaClassName} />
            </FormField>
            <SubmitButton>Tambah Catatan</SubmitButton>
          </form>
        </DataCard>
      </aside>
    </section>
  );
}
