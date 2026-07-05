# Sales-Managed Booking With MinIO S3 Design

## Goal

Change booking creation so only sales can create a housing booking for an existing customer email. Customer then completes the booking data and uploads KTP/KK documents. Documents are stored in MinIO-compatible S3; database stores object keys only.

## Current Context

- App stack: Next.js 16 App Router, React 19, Drizzle ORM, PostgreSQL, Node test runner.
- Current booking flow lets customers create bookings at `/dashboard/bookings/new`.
- Current sales dashboard lists all bookings and can update status/add notes.
- Existing `bookings` table requires `full_name`, `phone`, `address`, so it cannot represent a sales-created draft yet.
- Existing navigation exposes customer `Booking Baru`; this must be removed.

## Product Flow

### Sales creates the booking draft

- Sales opens `/sales/bookings`.
- Sales clicks `Buat Booking`.
- Sales form fields:
  - `customerEmail` required.
  - `projectId` required.
  - optional initial note.
- Server validates current user is role `sales`.
- Server normalizes customer email using existing auth email normalization.
- Server finds `users.email = customerEmail` and `users.role = "customer"`.
- If no matching customer exists, return inline form error: `Customer dengan email tersebut tidak ditemukan.`
- If email belongs to non-customer, return inline form error: `Email tersebut bukan akun customer.`
- Server creates booking with:
  - `customerId` from matched customer.
  - `projectId` from selected project.
  - `assignedSalesId` current sales user id.
  - `status = "new"`.
  - customer detail fields empty/null.
- After create, redirect sales to `/sales/bookings/<bookingId>`.

### Customer completes the booking

- Customer cannot create bookings directly.
- Customer `/dashboard/bookings` lists only bookings tied to their user id.
- Customer empty state says sales will create bookings for them.
- Customer booking cards show completion state:
  - `Perlu dilengkapi` when required detail/document fields are missing.
  - existing `StatusBadge` still shows booking status.
- Customer detail page shows a completion form when data is incomplete or editable.
- Customer completion form fields:
  - `fullName` required.
  - `phone` required.
  - `nik` optional but if present must be 16 digits.
  - `address` required.
  - `incomeRange` optional.
  - `preferredVisitDate` optional.
  - `note` optional.
  - `ktpDocument` required until a KTP document exists.
  - `kkDocument` required until a KK document exists.
- On submit, server validates current user owns the booking.
- Server validates files:
  - MIME type must be `image/jpeg`, `image/png`, or `application/pdf`.
  - max size: 5 MiB per file.
  - empty `File` values count as missing.
- Server uploads files to MinIO S3 and stores object keys.
- Server updates booking details and redirects/revalidates `/dashboard/bookings/<bookingId>`.

### Sales reviews submitted documents

- Sales detail page shows customer data fields once submitted.
- Sales detail page shows KTP/KK download links when object keys exist.
- Links are presigned S3 GET URLs, short-lived, generated server-side.
- Sales can continue using existing status update and notes.

## Data Model

Modify `bookings`:

- `full_name`: nullable text.
- `phone`: nullable text.
- `address`: nullable text.
- Add `ktp_document_key`: nullable text.
- Add `kk_document_key`: nullable text.

Keep existing fields:

- `customer_id` required.
- `project_id` required.
- `nik`, `income_range`, `preferred_visit_date`, `note` optional.
- `assigned_sales_id` nullable, set to sales id for sales-created bookings.
- `status` unchanged.

Completion is derived, not stored:

```ts
booking.fullName &&
booking.phone &&
booking.address &&
booking.ktpDocumentKey &&
booking.kkDocumentKey
```

No new enum/status is required.

## Storage

Use AWS SDK against MinIO-compatible S3.

Required env vars:

```env
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_BUCKET=meka-booking-documents
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_FORCE_PATH_STYLE=true
```

Object key format:

```text
bookings/<bookingId>/ktp.<ext>
bookings/<bookingId>/kk.<ext>
```

Extension mapping:

- `image/jpeg` -> `jpg`
- `image/png` -> `png`
- `application/pdf` -> `pdf`

S3 module interface:

```ts
export type BookingDocumentKind = "ktp" | "kk";

export function validateBookingDocument(file: File): string | null;

export async function uploadBookingDocument(input: {
  bookingId: string;
  kind: BookingDocumentKind;
  file: File;
}): Promise<string>;

export async function getBookingDocumentUrl(key: string): Promise<string>;
```

## Repository Interfaces

Add sales draft creation:

```ts
export type SalesBookingDraftInput = {
  customerEmail: string;
  projectId: string;
  note?: string;
};

export async function createSalesBookingDraft(input: {
  salesId: string;
  customerId: string;
  projectId: string;
  note?: string;
}): Promise<typeof bookings.$inferSelect>;
```

Add customer completion:

```ts
export type CustomerBookingCompletionInput = {
  fullName: string;
  phone: string;
  address: string;
  nik?: string;
  incomeRange?: string;
  preferredVisitDate?: Date | null;
  note?: string;
  ktpDocumentKey?: string;
  kkDocumentKey?: string;
};

export async function updateCustomerBookingCompletion(input: {
  customerId: string;
  bookingId: string;
  data: CustomerBookingCompletionInput;
}): Promise<typeof bookings.$inferSelect | null>;
```

## Route/UI Changes

### Customer

- Remove `/dashboard/bookings/new` from customer nav.
- Remove `Booking Baru` action from `/dashboard/bookings`.
- Keep `/dashboard/bookings/[id]` and add completion form there.
- Existing `/dashboard/bookings/new` route can be removed or changed to redirect `/dashboard/bookings`.

### Sales

- Add `/sales/bookings/new` page.
- Add client form component for sales booking creation.
- Add server action `createSalesBookingAction`.
- Add CTA on `/sales/bookings`: `Buat Booking`.
- Update empty state copy: sales creates bookings for customers here.

### Admin

- Admin can keep viewing/managing bookings through existing admin pages.
- This change does not add admin-created booking flow.

## Validation Rules

Sales booking draft:

- customer email required and normalized.
- project required.
- matched user must exist and have role `customer`.

Customer completion:

- `fullName`, `phone`, `address` required.
- `nik` optional; if present, 16 digits.
- KTP required unless `ktp_document_key` already exists.
- KK required unless `kk_document_key` already exists.
- each uploaded document max 5 MiB.
- allowed MIME types: JPEG, PNG, PDF.

## Tests

Add/update tests with Node test runner:

- `booking-validation.test.ts`
  - sales draft form normalizes email and project.
  - customer completion requires fullName/phone/address.
  - customer completion requires KTP/KK when keys missing.
  - document validation rejects unsupported MIME and oversize files.
- `dashboard-components.test.ts`
  - customer nav no longer includes `/dashboard/bookings/new`.
  - sales nav still includes `/sales/bookings`.
- `final-review-fixes.test.ts` or new focused test
  - sales draft action/repository path assigns `assignedSalesId` from sales user.

Manual smoke after implementation:

1. Start MinIO and create configured bucket.
2. Login as sales.
3. Create booking for existing customer email.
4. Login as customer.
5. Confirm booking appears without customer-created flow.
6. Complete data and upload KTP/KK PDF or image.
7. Login as sales.
8. Confirm detail page shows customer fields and KTP/KK links.

## Risks And Decisions

- MinIO/S3 required for uploads; local disk storage is intentionally not used.
- Do not store raw document bytes in PostgreSQL.
- Do not introduce a new booking status for completion; derive completeness from required fields and document keys.
- Do not allow customer-created bookings after this change.
- Existing bookings may have non-null required fields; migration only loosens constraints and adds nullable document keys.
