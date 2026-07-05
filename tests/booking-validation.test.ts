import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import * as bookingValidation from "../lib/bookings/validation";

type SalesDraftInput = {
  customerEmail: string;
  projectId: string;
  note?: string;
};

type CompletionInput = {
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

type BookingValidationApi = typeof bookingValidation & {
  salesBookingDraftInputFromForm(formData: FormData): SalesDraftInput;
  validateSalesBookingDraftInput(input: Pick<SalesDraftInput, "customerEmail" | "projectId">): string[];
  customerBookingCompletionInputFromForm(formData: FormData): CompletionInput;
  validateCustomerBookingCompletionInput(
    input: Pick<CompletionInput, "fullName" | "phone" | "address" | "nik" | "ktpDocument" | "kkDocument">,
    existingDocuments: { ktpDocumentKey?: string | null; kkDocumentKey?: string | null },
  ): string[];
};

type BookingDocumentsApi = {
  validateBookingDocument(file: File): string | null;
};

const validation = bookingValidation as BookingValidationApi;
const require = createRequire(import.meta.url);



test("sales draft form trims email/project and normalizes email case", () => {
  const formData = new FormData();
  formData.set("customerEmail", "  CUSTOMER@Example.COM  ");
  formData.set("projectId", "  living-asia  ");
  formData.set("note", "  Hubungi setelah jam kerja  ");

  assert.deepEqual(validation.salesBookingDraftInputFromForm(formData), {
    customerEmail: "customer@example.com",
    projectId: "living-asia",
    note: "Hubungi setelah jam kerja",
  });
});

test("sales draft validation requires customer email and project", () => {
  assert.deepEqual(validation.validateSalesBookingDraftInput({ customerEmail: "", projectId: "" }), [
    "Email customer wajib diisi.",
    "Pilih project.",
  ]);
});

test("customer completion form normalizes editable fields", () => {
  const ktpDocument = new File(["ktp"], "ktp.pdf", { type: "application/pdf" });
  const kkDocument = new File(["kk"], "kk.png", { type: "image/png" });
  const formData = new FormData();
  formData.set("fullName", "  Siti Aminah  ");
  formData.set("phone", "  081234567890  ");
  formData.set("address", "  Jalan Melati 1  ");
  formData.set("nik", "  1234567890123456  ");
  formData.set("incomeRange", "  5-10 juta  ");
  formData.set("preferredVisitDate", "2026-08-17");
  formData.set("note", "  Siap survei weekend  ");
  formData.set("ktpDocument", ktpDocument);
  formData.set("kkDocument", kkDocument);

  const input = validation.customerBookingCompletionInputFromForm(formData);

  assert.equal(input.fullName, "Siti Aminah");
  assert.equal(input.phone, "081234567890");
  assert.equal(input.address, "Jalan Melati 1");
  assert.equal(input.nik, "1234567890123456");
  assert.equal(input.incomeRange, "5-10 juta");
  assert.deepEqual(input.preferredVisitDate, new Date("2026-08-17"));
  assert.equal(input.note, "Siap survei weekend");
  assert.equal(input.ktpDocument, ktpDocument);
  assert.equal(input.kkDocument, kkDocument);
});

test("customer completion validation requires contact fields", () => {
  assert.deepEqual(
    validation.validateCustomerBookingCompletionInput(
      { fullName: "", phone: "", address: "", ktpDocument: new File(["ktp"], "ktp.pdf"), kkDocument: new File(["kk"], "kk.pdf") },
      { ktpDocumentKey: "bookings/booking-1/ktp.pdf", kkDocumentKey: "bookings/booking-1/kk.pdf" },
    ),
    ["Nama lengkap wajib diisi.", "Nomor HP wajib diisi.", "Alamat wajib diisi."],
  );
});

test("customer completion validation requires KTP and KK documents until existing keys are present", () => {
  const validContact = { fullName: "Siti Aminah", phone: "081234567890", address: "Jalan Melati 1" };

  assert.deepEqual(validation.validateCustomerBookingCompletionInput(validContact, { ktpDocumentKey: null, kkDocumentKey: null }), [
    "Dokumen KTP wajib diunggah.",
    "Dokumen KK wajib diunggah.",
  ]);

  assert.deepEqual(validation.validateCustomerBookingCompletionInput(validContact, { ktpDocumentKey: "bookings/booking-1/ktp.pdf", kkDocumentKey: "bookings/booking-1/kk.pdf" }), []);
});

test("validateBookingDocument rejects unsupported MIME types and files over 5 MiB", () => {
  const { validateBookingDocument } = require("../lib/bookings/documents.ts") as BookingDocumentsApi;

  assert.equal(validateBookingDocument(new File(["plain text"], "ktp.txt", { type: "text/plain" })), "Dokumen harus berupa JPG, PNG, atau PDF.");
  assert.equal(validateBookingDocument(new File([new Uint8Array(5 * 1024 * 1024 + 1)], "ktp.pdf", { type: "application/pdf" })), "Ukuran dokumen maksimal 5 MiB.");
  assert.equal(validateBookingDocument(new File([new Uint8Array(5 * 1024 * 1024)], "ktp.pdf", { type: "application/pdf" })), null);
});