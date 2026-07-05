# Meka Asia Property

Next.js 16 App Router application for Meka Asia Property. It contains the public company/portfolio landing page plus an authenticated booking workflow for customers, sales, and admins.

## Features

- Public landing page for Meka Asia Property projects in Lombok.
- Customer registration and login.
- JWT-backed session cookie stored as `meka_session` by default.
- Role-based dashboards:
  - `customer`: views sales-created bookings and completes booking details.
  - `sales`: creates booking drafts for existing customer emails, follows up bookings, updates status, and reviews uploaded documents.
  - `admin`: manages user roles and sales assignment for bookings.
- Sales-managed booking flow:
  - Sales creates a booking draft for a customer email and project.
  - Customer completes personal data on their dashboard.
  - Customer uploads KTP and KK documents.
  - Documents are stored in MinIO-compatible S3; PostgreSQL stores object keys only.
- PostgreSQL schema managed with Drizzle ORM migrations.
- Node test runner test suite.

## Tech Stack

- Node.js `>=22.13.0`
- Next.js `16.2.6`
- React `19.2.6`
- TypeScript `5.9.3`
- Tailwind CSS `4.2.1`
- Drizzle ORM + `pg`
- PostgreSQL
- MinIO-compatible S3 storage through AWS SDK v3
- ESLint 9 + `eslint-config-next`

## Prerequisites

Install:

- Node.js `>=22.13.0`
- npm
- PostgreSQL database
- MinIO or another S3-compatible object storage service

Optional for local MinIO:

```bash
docker run --rm -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  quay.io/minio/minio server /data --console-address ":9001"
```

Create the bucket used by `S3_BUCKET` before testing document uploads. The default bucket name is `meka-booking-documents`.

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Required variables:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/meka
SESSION_COOKIE_NAME=meka_session
JWT_SECRET=replace-with-a-long-random-secret
NODE_ENV=development
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_BUCKET=meka-booking-documents
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_FORCE_PATH_STYLE=true
```

Notes:

- `JWT_SECRET` is required before login can create sessions.
- `S3_FORCE_PATH_STYLE=true` is required for typical MinIO local setups.
- Uploaded booking documents are written to object keys like:
  - `bookings/<bookingId>/ktp.<ext>`
  - `bookings/<bookingId>/kk.<ext>`
- Allowed document MIME types: `image/jpeg`, `image/png`, `application/pdf`.
- Max document size: `5 MiB` per file.

## Quick Start

```bash
npm install
npm run db:migrate
npm run db:seed
ADMIN_NAME="Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="password123" npm run admin:create
npm run dev
```

Open:

- Public site: `http://localhost:3000`
- Login: `http://localhost:3000/login`
- Register: `http://localhost:3000/register`

## Database Setup

Generate migrations after schema changes:

```bash
npm run db:generate
```

Apply migrations:

```bash
npm run db:migrate
```

Seed active projects:

```bash
npm run db:seed
```

Create or promote an admin user:

```bash
ADMIN_NAME="Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="password123" npm run admin:create
```

`admin:create` behavior:

- requires `DATABASE_URL`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- lowercases/trims email
- requires password length >= 8
- creates a new admin if email does not exist
- promotes existing user to `admin` if email already exists

## User Roles

Roles are fixed in `db/schema.ts`:

- `customer`
- `sales`
- `admin`

### Customer

Customer users can:

- register and login
- view bookings tied to their account
- complete sales-created booking drafts
- upload KTP and KK documents

Customers cannot create bookings directly. `/dashboard/bookings/new` redirects back to `/dashboard/bookings`.

### Sales

Sales users can:

- open `/sales/bookings`
- create booking drafts at `/sales/bookings/new`
- create drafts only for an existing `customer` email
- assign themselves to created bookings
- view KTP/KK download links after customer upload
- update booking status
- add follow-up notes

### Admin

Admin users can:

- open `/admin`
- manage user roles at `/admin/users`
- view all bookings at `/admin/bookings`
- assign or clear sales users on bookings

## Booking Flow

1. Customer registers normally.
2. Admin promotes a user to `sales`, or inserts/updates one through admin tools.
3. Sales logs in and opens `/sales/bookings/new`.
4. Sales enters:
   - existing customer email
   - project
   - optional initial note
5. App creates a booking draft with status `new` and `assignedSalesId` set to that sales user.
6. Customer logs in and opens `/dashboard/bookings`.
7. Customer sees the draft marked `Perlu dilengkapi`.
8. Customer opens the booking detail page and fills:
   - full name
   - phone
   - NIK, optional but must be 16 digits when provided
   - address
   - income range
   - preferred survey date
   - note
   - KTP document
   - KK document
9. App uploads KTP/KK to S3 and stores object keys in PostgreSQL.
10. Sales opens the booking detail page and downloads documents through presigned links.

Booking statuses:

- `new`
- `contacted`
- `site_visit`
- `reserved`
- `rejected`
- `cancelled`

Booking completion is derived from required fields and document keys, not from a separate status.

## Project Structure

```text
app/
  page.tsx                         Public landing page
  (auth)/                          Login/register pages and actions
  dashboard/                       Customer dashboard
    bookings/                      Customer booking list/detail/completion
  sales/                           Sales dashboard and booking operations
  admin/                           Admin dashboard, users, assignments
  logout/route.ts                  Session deletion route
components/dashboard/              Shared dashboard cards, forms, nav, badges
db/
  schema.ts                        Drizzle schema
  index.ts                         DB proxy/client
  projects.ts                      Seed project rows
drizzle/                           SQL migrations and Drizzle metadata
lib/
  auth/                            Passwords, JWT, sessions, current user helpers
  bookings/                        Booking validation, repository, S3 documents
  admin/                           Admin repository and role helpers
scripts/
  seed.ts                          Project seed script
  create-admin.ts                  Admin bootstrap script
tests/                             Node test runner tests
public/                            Static assets
```

## Commands

```bash
npm run dev
```

Start the local development server.

```bash
npm run build
```

Create a production build and run TypeScript checks.

```bash
npm run start
```

Run the production server after `npm run build`.

```bash
npm run lint
```

Run ESLint.

```bash
npm test
```

Run all tests with Node's built-in test runner through `tsx`.

```bash
npm run db:generate
```

Generate Drizzle migration files from schema changes.

```bash
npm run db:migrate
```

Apply Drizzle migrations.

```bash
npm run db:seed
```

Seed active housing projects.

```bash
npm run admin:create
```

Create or promote an admin user using environment variables.

## Testing

Run all tests:

```bash
npm test
```

Run one test file:

```bash
node --import tsx --test tests/booking-validation.test.ts
```

Current test coverage includes:

- password hashing and auth validation
- JWT signing/tamper rejection
- role validation
- admin creation input validation
- booking validation and document validation
- dashboard nav contracts
- server action/static regression checks
- schema enum contracts
- dashboard form accessibility/touch target checks

## Verification Before Deploy

Run:

```bash
npm test
npm run lint
npm run build
```

Then smoke test manually:

1. Start PostgreSQL and MinIO.
2. Apply migrations with `npm run db:migrate`.
3. Seed projects with `npm run db:seed`.
4. Create an admin with `npm run admin:create`.
5. Register a customer.
6. Promote or create a sales user.
7. Login as sales and create a booking for the customer email.
8. Login as customer and complete booking details with KTP/KK upload.
9. Login as sales and confirm document links download correctly.
10. Logout and confirm session cookie is cleared.

## Storage Details

Document storage lives in `lib/bookings/documents.ts`.

- Upload command: `PutObjectCommand`
- Download link: presigned `GetObjectCommand`
- Expiry: 10 minutes
- Object key format: `bookings/<bookingId>/<kind>.<ext>`
- Supported kinds: `ktp`, `kk`

The app does not store uploaded document bytes in PostgreSQL.

## Security Notes

- Passwords are hashed with `scrypt` and per-password random salt.
- Session cookies are HTTP-only and use `sameSite=lax`.
- Production cookies are `secure` when `NODE_ENV=production`.
- JWT payload tampering invalidates sessions because the app verifies signature and persisted session hash.
- Booking document downloads are presigned server-side instead of exposing raw bucket credentials.
- Sales booking creation requires an existing user with role `customer`.

## Troubleshooting

### `JWT_SECRET is required for session cookies.`

Set `JWT_SECRET` in `.env`, then restart the dev/server process.

### Login succeeds but redirect loops to `/login`

Check:

- `DATABASE_URL` points to the migrated database.
- `sessions` table exists.
- `JWT_SECRET` is stable between login and page loads.

### Customer upload fails with S3 env error

Check all S3 variables are set:

- `S3_ENDPOINT`
- `S3_REGION`
- `S3_BUCKET`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `S3_FORCE_PATH_STYLE`

Restart the app after changing `.env`.

### Upload fails locally against MinIO

Check:

- MinIO is running on `S3_ENDPOINT`.
- Bucket exists.
- Access key and secret match MinIO credentials.
- `S3_FORCE_PATH_STYLE=true`.

### `DATABASE_URL is required.`

Set `DATABASE_URL` in `.env` before running migrations, seed, admin creation, or the app.

## Deployment Checklist

- Set all required environment variables in the deployment platform.
- Use a persistent PostgreSQL database.
- Use managed S3-compatible storage or a reachable MinIO instance.
- Create the configured S3 bucket before accepting uploads.
- Run migrations before routing production traffic.
- Use a strong random `JWT_SECRET`.
- Run `npm test`, `npm run lint`, and `npm run build`.
