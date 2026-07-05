# Sales-Managed Booking With MinIO S3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sales creates booking drafts for customer emails; customers complete data and upload KTP/KK to MinIO-compatible S3.

**Architecture:** Keep booking domain logic in `lib/bookings/*`, route actions thin, and S3 object storage behind one small module. Booking completeness is derived from nullable DB fields and document keys; no new status enum.

**Tech Stack:** Next.js 16 App Router, React 19, Drizzle ORM, PostgreSQL, Node test runner, AWS SDK v3 S3 client against MinIO.

## Global Constraints

- Do not allow customer-created bookings after this change.
- Store document bytes in MinIO/S3 only; PostgreSQL stores object keys only.
- Use object keys `bookings/<bookingId>/ktp.<ext>` and `bookings/<bookingId>/kk.<ext>`.
- Allowed document MIME types: `image/jpeg`, `image/png`, `application/pdf`.
- Max document size: 5 MiB per file.
- Required env vars: `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_FORCE_PATH_STYLE`.
- Keep UI accessible: visible labels, inline errors with `role="alert"`, touch targets at least 44px.

---

### Task 1: Tests First

**Files:**
- Modify: `tests/booking-validation.test.ts`
- Modify: `tests/dashboard-components.test.ts`
- Modify or create: focused test for sales-created booking assignment

**Interfaces:**
- Produces failing tests for Tasks 2-5.

- [ ] Add tests for sales draft form parsing and customer completion validation.
- [ ] Add tests for document validation MIME and size.
- [ ] Update nav tests so customer nav excludes `/dashboard/bookings/new`.
- [ ] Add focused static test that sales booking creation sets `assignedSalesId`.
- [ ] Run `npm test`; expected FAIL because implementation is missing.

### Task 2: Database and Dependencies

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `db/schema.ts`
- Create: `drizzle/0001_sales_managed_booking_docs.sql`
- Modify: `.env.example`

**Interfaces:**
- Produces nullable booking fields and document key columns.
- Produces AWS SDK S3 dependencies.

- [ ] Install `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`.
- [ ] Make `bookings.fullName`, `bookings.phone`, and `bookings.address` nullable in Drizzle schema.
- [ ] Add `ktpDocumentKey` and `kkDocumentKey` text columns.
- [ ] Add migration SQL that drops NOT NULL constraints and adds nullable document key columns.
- [ ] Add MinIO env vars to `.env.example`.

### Task 3: Booking Domain and S3 Storage

**Files:**
- Modify: `lib/bookings/validation.ts`
- Modify: `lib/bookings/repository.ts`
- Create: `lib/bookings/documents.ts`

**Interfaces:**
- Produces `salesBookingDraftInputFromForm`, `validateSalesBookingDraftInput`.
- Produces `customerBookingCompletionInputFromForm`, `validateCustomerBookingCompletionInput`.
- Produces `validateBookingDocument`, `uploadBookingDocument`, `getBookingDocumentUrl`.
- Produces `createSalesBookingDraft`, `updateCustomerBookingCompletion`.

- [ ] Implement sales draft parsing and validation.
- [ ] Implement customer completion parsing and validation.
- [ ] Implement document validation and S3 upload/presign helpers.
- [ ] Implement repository functions for sales drafts and customer completion.
- [ ] Run focused booking tests; expected PASS.

### Task 4: Route Actions and Customer UI

**Files:**
- Modify: `components/dashboard/navigation.ts`
- Modify: `app/dashboard/bookings/page.tsx`
- Modify: `app/dashboard/bookings/[id]/page.tsx`
- Modify: `app/dashboard/bookings/actions.ts`
- Remove or redirect: `app/dashboard/bookings/new/page.tsx`
- Remove or leave unused: `app/dashboard/bookings/new/form.tsx`

**Interfaces:**
- Consumes Task 3 domain interfaces.
- Produces customer completion UI/action.

- [ ] Remove customer `Booking Baru` nav/action.
- [ ] Show customer booking cards with derived `Perlu dilengkapi` state.
- [ ] Add customer completion action that validates, uploads documents, and updates booking.
- [ ] Add multipart completion form on booking detail page.
- [ ] Redirect `/dashboard/bookings/new` back to `/dashboard/bookings` or remove the route.

### Task 5: Sales Create UI and Review Documents

**Files:**
- Modify: `app/sales/bookings/page.tsx`
- Create: `app/sales/bookings/new/page.tsx`
- Create: `app/sales/bookings/new/form.tsx`
- Create or modify: `app/sales/bookings/actions.ts`
- Modify: `app/sales/bookings/[id]/page.tsx`

**Interfaces:**
- Consumes Task 3 domain interfaces.
- Produces sales draft creation and document review links.

- [ ] Add `Buat Booking` CTA.
- [ ] Add sales booking creation form and action.
- [ ] Validate existing customer role by email before creating booking.
- [ ] Show KTP/KK presigned download links in sales detail when keys exist.
- [ ] Run focused tests; expected PASS.

### Task 6: Verification Smoke

**Files:**
- No planned source edits.

- [ ] Run `npm test`; expected PASS.
- [ ] Run `npm run lint`; expected PASS.
- [ ] Run `npm run build`; expected PASS.
- [ ] If MinIO env and service are available, manually smoke sales create -> customer complete -> sales document links.
