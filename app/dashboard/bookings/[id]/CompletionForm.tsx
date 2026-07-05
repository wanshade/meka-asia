"use client";

import { useActionState } from "react";
import { FormField } from "../../../../components/dashboard/FormField";
import { SubmitButton } from "../../../../components/dashboard/SubmitButton";
import { dashboardControlClassName, dashboardTextareaClassName } from "../../../../components/dashboard/formControls";
import type { BookingActionState } from "../actions";
import { completeBookingAction } from "../actions";

const initialState: BookingActionState = { errors: [] };

type CompletionFormProps = {
  booking: {
    id: string;
    fullName: string | null;
    phone: string | null;
    address: string | null;
    nik: string | null;
    incomeRange: string | null;
    preferredVisitDate: Date | null;
    note: string | null;
    ktpDocumentKey: string | null;
    kkDocumentKey: string | null;
  };
};

function dateValue(value: Date | null): string {
  return value?.toISOString().slice(0, 10) ?? "";
}

export function CompletionForm({ booking }: CompletionFormProps) {
  const [state, formAction, pending] = useActionState(completeBookingAction.bind(null, booking.id), initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.errors.length > 0 ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          <p>Periksa kembali data booking:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {state.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <FormField label="Nama Lengkap">
        <input name="fullName" required defaultValue={booking.fullName ?? ""} className={dashboardControlClassName} />
      </FormField>
      <FormField label="Nomor HP">
        <input name="phone" required defaultValue={booking.phone ?? ""} className={dashboardControlClassName} />
      </FormField>
      <FormField label="NIK" helper="Opsional, 16 digit">
        <input name="nik" defaultValue={booking.nik ?? ""} className={dashboardControlClassName} />
      </FormField>
      <FormField label="Alamat">
        <textarea name="address" required defaultValue={booking.address ?? ""} className={dashboardTextareaClassName} />
      </FormField>
      <FormField label="Range Penghasilan" helper="Opsional">
        <input name="incomeRange" defaultValue={booking.incomeRange ?? ""} className={dashboardControlClassName} />
      </FormField>
      <FormField label="Tanggal Survey" helper="Opsional">
        <input name="preferredVisitDate" type="date" defaultValue={dateValue(booking.preferredVisitDate)} className={dashboardControlClassName} />
      </FormField>
      <FormField label="Catatan" helper="Opsional">
        <textarea name="note" defaultValue={booking.note ?? ""} className={dashboardTextareaClassName} />
      </FormField>
      <FormField label="Upload KTP" helper={booking.ktpDocumentKey ? "Kosongkan jika tidak ingin mengganti dokumen." : "Wajib JPG, PNG, atau PDF. Maksimal 5 MiB."}>
        <input name="ktpDocument" type="file" required={!booking.ktpDocumentKey} accept="image/jpeg,image/png,application/pdf" className={dashboardControlClassName} />
      </FormField>
      <FormField label="Upload KK" helper={booking.kkDocumentKey ? "Kosongkan jika tidak ingin mengganti dokumen." : "Wajib JPG, PNG, atau PDF. Maksimal 5 MiB."}>
        <input name="kkDocument" type="file" required={!booking.kkDocumentKey} accept="image/jpeg,image/png,application/pdf" className={dashboardControlClassName} />
      </FormField>
      <SubmitButton disabled={pending}>{pending ? "Menyimpan..." : "Simpan Data Booking"}</SubmitButton>
    </form>
  );
}
