import { normalizeEmail } from "../auth/validation";


export type SalesBookingDraftInput = {
  customerEmail: string;
  projectId: string;
  note?: string;
};

export type CustomerBookingCompletionInput = {
  fullName: string;
  phone: string;
  address: string;
  nik?: string;
  incomeRange?: string;
  preferredVisitDate?: Date | null;
  note?: string;
  ktpDocument?: File | null;
  kkDocument?: File | null;
};

function optionalFile(formData: FormData, name: string): File | null {
  const value = formData.get(name);
  return value instanceof File && value.size > 0 ? value : null;
}


export function salesBookingDraftInputFromForm(formData: FormData): SalesBookingDraftInput {
  return {
    customerEmail: normalizeEmail(String(formData.get("customerEmail") ?? "")),
    projectId: String(formData.get("projectId") ?? "").trim(),
    note: String(formData.get("note") ?? "").trim() || undefined,
  };
}

export function customerBookingCompletionInputFromForm(formData: FormData): CustomerBookingCompletionInput {
  const rawDate = String(formData.get("preferredVisitDate") ?? "").trim();
  return {
    fullName: String(formData.get("fullName") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    nik: String(formData.get("nik") ?? "").trim() || undefined,
    incomeRange: String(formData.get("incomeRange") ?? "").trim() || undefined,
    preferredVisitDate: rawDate ? new Date(rawDate) : null,
    note: String(formData.get("note") ?? "").trim() || undefined,
    ktpDocument: optionalFile(formData, "ktpDocument"),
    kkDocument: optionalFile(formData, "kkDocument"),
  };
}


export function validateSalesBookingDraftInput(input: Pick<SalesBookingDraftInput, "customerEmail" | "projectId">): string[] {
  const errors: string[] = [];
  if (!input.customerEmail) errors.push("Email customer wajib diisi.");
  if (!input.projectId) errors.push("Pilih project.");
  return errors;
}

export function validateCustomerBookingCompletionInput(
  input: Pick<CustomerBookingCompletionInput, "fullName" | "phone" | "address" | "nik" | "ktpDocument" | "kkDocument">,
  existingDocuments: { ktpDocumentKey?: string | null; kkDocumentKey?: string | null },
): string[] {
  const errors: string[] = [];
  if (!input.fullName) errors.push("Nama lengkap wajib diisi.");
  if (!input.phone) errors.push("Nomor HP wajib diisi.");
  if (!input.address) errors.push("Alamat wajib diisi.");
  if (input.nik && !/^\d{16}$/.test(input.nik)) errors.push("NIK harus 16 digit angka.");
  if (!existingDocuments.ktpDocumentKey && !input.ktpDocument) errors.push("Dokumen KTP wajib diunggah.");
  if (!existingDocuments.kkDocumentKey && !input.kkDocument) errors.push("Dokumen KK wajib diunggah.");
  return errors;
}

