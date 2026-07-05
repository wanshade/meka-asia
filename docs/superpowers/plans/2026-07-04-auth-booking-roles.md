# Auth Booking Roles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build login, register, customer booking input, and role-based dashboards for customer, sales, and admin users.

**Architecture:** Use standard Next.js 16 App Router with server actions and server-only data access. PostgreSQL stores users, sessions, projects, bookings, and booking notes. Drizzle ORM owns schema, migrations, typed queries, and seed scripts.

**Tech Stack:** Next.js 16, React 19, TypeScript, PostgreSQL, Drizzle ORM, node-postgres `pg`, Node `crypto.scrypt`, Node test runner.

## Global Constraints

- Approved approach: Custom email/password auth with server-side sessions, standard Next.js 16 App Router, PostgreSQL as the database, and Drizzle ORM for schema, migrations, and typed queries.
- Roles are fixed: `customer`, `sales`, `admin`.
- Registration always creates `customer`.
- PostgreSQL is the only application database.
- Use `DATABASE_URL` for the PostgreSQL connection string.
- Use Drizzle migrations, not `db push`, for schema changes committed to the project.
- Keep DB access server-only; never import the DB client into Client Components.
- Do not introduce OAuth, email verification, password reset, payments, file upload, or notification workflows in this plan.
- Do not build inventory/unit availability yet; booking captures interest and follow-up status only.
- No git commit steps: this workspace is not a git repository.

---

### Task 1: Drizzle PostgreSQL Foundation

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `drizzle.config.ts`
- Create: `db/schema.ts`
- Create: `db/index.ts`
- Create: `db/projects.ts`
- Create: `scripts/seed.ts`
- Create: `.env.example`
- Test: `tests/schema-contract.test.ts`

**Interfaces:**
- Produces: Drizzle schema exports `users`, `sessions`, `projects`, `bookings`, `bookingNotes`, `userRoleEnum`, `bookingStatusEnum`.
- Produces: `db` server-only Drizzle client from `DATABASE_URL`.
- Produces: `projectSeedRows` array for initial portfolio projects.

- [ ] **Step 1: Write the failing schema contract test**

Create `tests/schema-contract.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { bookingStatusEnum, projectSeedRows, userRoleEnum } from "../db/schema";

test("schema exposes the fixed user roles", () => {
  assert.deepEqual(userRoleEnum.enumValues, ["customer", "sales", "admin"]);
});

test("schema exposes the fixed booking statuses", () => {
  assert.deepEqual(bookingStatusEnum.enumValues, [
    "new",
    "contacted",
    "site_visit",
    "reserved",
    "rejected",
    "cancelled",
  ]);
});

test("project seeds include landing page portfolio names", () => {
  assert.deepEqual(
    projectSeedRows.map((project) => project.name),
    ["Living Asia", "Green Asia", "Green Tamarin", "Polinesia", "Lavida", "Melanesia"],
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/schema-contract.test.ts
```

Expected: FAIL because `db/schema.ts` does not exist.

- [ ] **Step 3: Install Drizzle/PostgreSQL tooling**

Run:

```bash
npm install drizzle-orm pg dotenv
npm install -D drizzle-kit tsx @types/pg
```

Expected: `package.json` and `package-lock.json` include Drizzle, pg, dotenv, drizzle-kit, tsx, and pg types.

- [ ] **Step 4: Add test and DB scripts**

Modify `package.json` scripts to include:

```json
{
  "test": "node --import tsx --test",
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:seed": "tsx scripts/seed.ts"
}
```

Keep existing `dev`, `build`, `start`, and `lint` scripts.

- [ ] **Step 5: Create Drizzle config**

Create `drizzle.config.ts`:

```ts
import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
```

- [ ] **Step 6: Create project seed data**

Create `db/projects.ts`:

```ts
export const projectSeedRows = [
  { id: "living-asia", name: "Living Asia", location: "Bypass Lombok", active: true },
  { id: "green-asia", name: "Green Asia", location: "Bagik Polak, Labuapi", active: true },
  { id: "green-tamarin", name: "Green Tamarin", location: "Bagik Polak, Labuapi", active: true },
  { id: "polinesia", name: "Polinesia", location: "Lombok Barat", active: true },
  { id: "lavida", name: "Lavida", location: "Lombok", active: true },
  { id: "melanesia", name: "Melanesia", location: "Bagik Polak, Labuapi", active: true },
] as const;
```

- [ ] **Step 7: Create Drizzle schema**

Create `db/schema.ts`:

```ts
import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { projectSeedRows } from "./projects";

export { projectSeedRows };

export const userRoleEnum = pgEnum("user_role", ["customer", "sales", "admin"]);
export const bookingStatusEnum = pgEnum("booking_status", [
  "new",
  "contacted",
  "site_visit",
  "reserved",
  "rejected",
  "cancelled",
]);

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("customer"),
    phone: text("phone"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_unique").on(table.tokenHash),
    index("sessions_user_id_idx").on(table.userId),
  ],
);

export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    location: text("location").notNull(),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("projects_name_unique").on(table.name)],
);

export const bookings = pgTable(
  "bookings",
  {
    id: text("id").primaryKey(),
    customerId: text("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    nik: text("nik"),
    address: text("address").notNull(),
    incomeRange: text("income_range"),
    preferredVisitDate: timestamp("preferred_visit_date", { withTimezone: true }),
    note: text("note"),
    status: bookingStatusEnum("status").notNull().default("new"),
    assignedSalesId: text("assigned_sales_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("bookings_customer_id_idx").on(table.customerId),
    index("bookings_project_id_idx").on(table.projectId),
    index("bookings_assigned_sales_id_idx").on(table.assignedSalesId),
    index("bookings_status_idx").on(table.status),
  ],
);

export const bookingNotes = pgTable(
  "booking_notes",
  {
    id: text("id").primaryKey(),
    bookingId: text("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
    authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    note: text("note").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("booking_notes_booking_id_idx").on(table.bookingId)],
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  customerBookings: many(bookings, { relationName: "customerBookings" }),
  assignedBookings: many(bookings, { relationName: "assignedBookings" }),
  bookingNotes: many(bookingNotes),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const projectsRelations = relations(projects, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  customer: one(users, {
    fields: [bookings.customerId],
    references: [users.id],
    relationName: "customerBookings",
  }),
  assignedSales: one(users, {
    fields: [bookings.assignedSalesId],
    references: [users.id],
    relationName: "assignedBookings",
  }),
  project: one(projects, { fields: [bookings.projectId], references: [projects.id] }),
  notes: many(bookingNotes),
}));

export const bookingNotesRelations = relations(bookingNotes, ({ one }) => ({
  booking: one(bookings, { fields: [bookingNotes.bookingId], references: [bookings.id] }),
  author: one(users, { fields: [bookingNotes.authorId], references: [users.id] }),
}));
```

- [ ] **Step 8: Create server-only DB client**

Create `db/index.ts`:

```ts
import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required for PostgreSQL access.");
}

const pool = new Pool({ connectionString });

export const db = drizzle(pool, { schema });
```

- [ ] **Step 9: Create seed script**

Create `scripts/seed.ts`:

```ts
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { projects, projectSeedRows } from "../db/schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");

const pool = new Pool({ connectionString });
const db = drizzle(pool);

await db.insert(projects).values([...projectSeedRows]).onConflictDoNothing();
await pool.end();
```

- [ ] **Step 10: Create env example**

Create `.env.example`:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/meka
SESSION_COOKIE_NAME=meka_session
NODE_ENV=development
```

- [ ] **Step 11: Verify schema test passes**

Run:

```bash
npm test -- tests/schema-contract.test.ts
```

Expected: PASS.

- [ ] **Step 12: Generate migration**

Run:

```bash
npm run db:generate
```

Expected: creates SQL migration files under `drizzle/`.

---

### Task 2: Auth Core

**Files:**
- Create: `lib/auth/password.ts`
- Create: `lib/auth/session.ts`
- Create: `lib/auth/current-user.ts`
- Create: `lib/auth/validation.ts`
- Test: `tests/auth.test.ts`

**Interfaces:**
- Consumes: `db`, `users`, `sessions` from Task 1.
- Produces: `hashPassword(password)`, `verifyPassword(password, storedHash)`, `createSession(userId)`, `deleteCurrentSession()`, `getCurrentUser()`, `requireUser()`, `requireRole(...roles)`.

- [ ] **Step 1: Write failing auth unit tests**

Create `tests/auth.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "../lib/auth/password";
import { normalizeEmail, validatePassword } from "../lib/auth/validation";

test("hashPassword verifies the correct password", async () => {
  const stored = await hashPassword("rumah12345");
  assert.equal(await verifyPassword("rumah12345", stored), true);
});

test("hashPassword rejects the wrong password", async () => {
  const stored = await hashPassword("rumah12345");
  assert.equal(await verifyPassword("salah12345", stored), false);
});

test("normalizeEmail trims and lowercases", () => {
  assert.equal(normalizeEmail(" USER@Example.COM "), "user@example.com");
});

test("validatePassword requires at least 8 characters", () => {
  assert.equal(validatePassword("1234567"), "Password minimal 8 karakter.");
  assert.equal(validatePassword("12345678"), null);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/auth.test.ts
```

Expected: FAIL because auth modules do not exist.

- [ ] **Step 3: Implement password hashing**

Create `lib/auth/password.ts`:

```ts
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const keyLength = 64;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(password, salt, keyLength)) as Buffer;
  return `${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;

  const hashBuffer = Buffer.from(hash, "hex");
  const derivedKey = (await scryptAsync(password, salt, hashBuffer.length)) as Buffer;

  return hashBuffer.length === derivedKey.length && timingSafeEqual(hashBuffer, derivedKey);
}
```

- [ ] **Step 4: Implement validation helpers**

Create `lib/auth/validation.ts`:

```ts
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized.includes("@")) return "Email tidak valid.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password minimal 8 karakter.";
  return null;
}

export function validateName(name: string): string | null {
  if (name.trim().length < 2) return "Nama minimal 2 karakter.";
  return null;
}

export function validatePhone(phone: string): string | null {
  if (phone.trim().length < 8) return "Nomor HP minimal 8 karakter.";
  return null;
}
```

- [ ] **Step 5: Implement session helpers**

Create `lib/auth/session.ts`:

```ts
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "../../db";
import { sessions } from "../../db/schema";

export const sessionCookieName = process.env.SESSION_COOKIE_NAME ?? "meka_session";
const sessionDays = 7;

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + sessionDays * 24 * 60 * 60 * 1000);

  await db.insert(sessions).values({
    id: crypto.randomUUID(),
    userId,
    tokenHash: hashSessionToken(token),
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashSessionToken(token)));
  }
  cookieStore.delete(sessionCookieName);
}
```

- [ ] **Step 6: Implement current user helpers**

Create `lib/auth/current-user.ts`:

```ts
import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "../../db";
import { sessions, users } from "../../db/schema";
import { hashSessionToken, sessionCookieName } from "./session";

export type AppRole = "customer" | "sales" | "admin";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (!token) return null;

  const [row] = await db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, hashSessionToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);

  return row ?? null;
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(...roles: AppRole[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}
```

- [ ] **Step 7: Verify auth tests pass**

Run:

```bash
npm test -- tests/auth.test.ts
```

Expected: PASS.

---

### Task 3: Login, Register, Logout Actions and Pages

**Files:**
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/register/page.tsx`
- Create: `app/(auth)/actions.ts`
- Create: `app/logout/route.ts`
- Modify: `app/page.tsx`
- Test: `tests/auth-actions.test.ts`

**Interfaces:**
- Consumes: auth helpers from Task 2 and Drizzle DB from Task 1.
- Produces: `registerAction`, `loginAction`, and `/logout` route.

- [ ] **Step 1: Write failing action validation tests**

Create `tests/auth-actions.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { registrationInputFromForm } from "../app/(auth)/actions";

test("registrationInputFromForm always returns customer role", () => {
  const form = new FormData();
  form.set("name", "Budi");
  form.set("email", "BUDI@example.com");
  form.set("password", "password123");
  form.set("phone", "081234567890");
  form.set("role", "admin");

  assert.deepEqual(registrationInputFromForm(form), {
    name: "Budi",
    email: "budi@example.com",
    password: "password123",
    phone: "081234567890",
    role: "customer",
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/auth-actions.test.ts
```

Expected: FAIL because `app/(auth)/actions.ts` does not exist.

- [ ] **Step 3: Implement auth actions**

Create `app/(auth)/actions.ts`:

```ts
"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "../../db";
import { users } from "../../db/schema";
import { createSession } from "../../lib/auth/session";
import { hashPassword, verifyPassword } from "../../lib/auth/password";
import { normalizeEmail, validateEmail, validateName, validatePassword, validatePhone } from "../../lib/auth/validation";

export type AuthActionState = { error: string | null };

export function registrationInputFromForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    email: normalizeEmail(String(formData.get("email") ?? "")),
    password: String(formData.get("password") ?? ""),
    phone: String(formData.get("phone") ?? "").trim(),
    role: "customer" as const,
  };
}

export async function registerAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const input = registrationInputFromForm(formData);
  const error = validateName(input.name) ?? validateEmail(input.email) ?? validatePassword(input.password) ?? validatePhone(input.phone);
  if (error) return { error };

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existing) return { error: "Email sudah terdaftar." };

  const [user] = await db
    .insert(users)
    .values({
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      phone: input.phone,
      role: "customer",
    })
    .returning({ id: users.id });

  await createSession(user.id);
  redirect("/dashboard");
}

export async function loginAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Email atau password salah." };
  }

  await createSession(user.id);
  redirect("/dashboard");
}
```

- [ ] **Step 4: Implement login page**

Create `app/(auth)/login/page.tsx`:

```tsx
import Link from "next/link";
import { loginAction } from "../actions";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#f6f7f5] px-5 py-16 text-[#151515]">
      <div className="mx-auto max-w-md rounded-2xl border border-[#dedfd8] bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-[#024ad8]">Meka Asia Property</p>
        <h1 className="mt-3 text-3xl font-semibold">Login</h1>
        <form action={loginAction.bind(null, { error: null })} className="mt-8 space-y-4">
          <label className="block text-sm font-medium">Email<input name="email" type="email" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
          <label className="block text-sm font-medium">Password<input name="password" type="password" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
          <button className="w-full rounded-lg bg-[#024ad8] px-4 py-3 text-sm font-semibold text-white" type="submit">Masuk</button>
        </form>
        <p className="mt-5 text-sm text-[#62635d]">Belum punya akun? <Link className="text-[#024ad8]" href="/register">Daftar</Link></p>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Implement register page**

Create `app/(auth)/register/page.tsx`:

```tsx
import Link from "next/link";
import { registerAction } from "../actions";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#f6f7f5] px-5 py-16 text-[#151515]">
      <div className="mx-auto max-w-md rounded-2xl border border-[#dedfd8] bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-[#024ad8]">Meka Asia Property</p>
        <h1 className="mt-3 text-3xl font-semibold">Daftar Customer</h1>
        <form action={registerAction.bind(null, { error: null })} className="mt-8 space-y-4">
          <label className="block text-sm font-medium">Nama<input name="name" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
          <label className="block text-sm font-medium">Email<input name="email" type="email" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
          <label className="block text-sm font-medium">Nomor HP<input name="phone" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
          <label className="block text-sm font-medium">Password<input name="password" type="password" minLength={8} required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
          <button className="w-full rounded-lg bg-[#024ad8] px-4 py-3 text-sm font-semibold text-white" type="submit">Daftar</button>
        </form>
        <p className="mt-5 text-sm text-[#62635d]">Sudah punya akun? <Link className="text-[#024ad8]" href="/login">Login</Link></p>
      </div>
    </main>
  );
}
```

- [ ] **Step 6: Implement logout route**

Create `app/logout/route.ts`:

```ts
import { redirect } from "next/navigation";
import { deleteCurrentSession } from "../../lib/auth/session";

export async function GET() {
  await deleteCurrentSession();
  redirect("/");
}
```

- [ ] **Step 7: Wire landing page Login link**

Modify `app/page.tsx`: change the nav Login link `href` from `#` to `/login`.

- [ ] **Step 8: Verify action test passes**

Run:

```bash
npm test -- tests/auth-actions.test.ts
```

Expected: PASS.

---

### Task 4: Booking Domain Logic

**Files:**
- Create: `lib/bookings/validation.ts`
- Create: `lib/bookings/repository.ts`
- Test: `tests/booking-validation.test.ts`

**Interfaces:**
- Consumes: Drizzle schema from Task 1.
- Produces: `bookingInputFromForm(formData)`, `validateBookingInput(input)`, `createCustomerBooking(customerId, input)`, `getCustomerBooking(userId, bookingId)`, `getSalesBooking(bookingId)`, `updateBookingStatus(bookingId, status, actorId)`, `addBookingNote(bookingId, authorId, note)`.

- [ ] **Step 1: Write failing booking validation tests**

Create `tests/booking-validation.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { validateBookingInput } from "../lib/bookings/validation";

test("validateBookingInput requires contact fields", () => {
  assert.deepEqual(validateBookingInput({ projectId: "", fullName: "", phone: "", address: "" }), [
    "Pilih project.",
    "Nama lengkap wajib diisi.",
    "Nomor HP wajib diisi.",
    "Alamat wajib diisi.",
  ]);
});

test("validateBookingInput rejects invalid NIK", () => {
  assert.deepEqual(
    validateBookingInput({ projectId: "living-asia", fullName: "Budi", phone: "081234567890", address: "Lombok", nik: "123" }),
    ["NIK harus 16 digit angka."],
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/booking-validation.test.ts
```

Expected: FAIL because booking validation module does not exist.

- [ ] **Step 3: Implement booking validation**

Create `lib/bookings/validation.ts`:

```ts
export type BookingInput = {
  projectId: string;
  fullName: string;
  phone: string;
  address: string;
  nik?: string;
  incomeRange?: string;
  preferredVisitDate?: Date | null;
  note?: string;
};

export function bookingInputFromForm(formData: FormData): BookingInput {
  const rawDate = String(formData.get("preferredVisitDate") ?? "").trim();
  return {
    projectId: String(formData.get("projectId") ?? "").trim(),
    fullName: String(formData.get("fullName") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    nik: String(formData.get("nik") ?? "").trim() || undefined,
    incomeRange: String(formData.get("incomeRange") ?? "").trim() || undefined,
    preferredVisitDate: rawDate ? new Date(rawDate) : null,
    note: String(formData.get("note") ?? "").trim() || undefined,
  };
}

export function validateBookingInput(input: Pick<BookingInput, "projectId" | "fullName" | "phone" | "address" | "nik">): string[] {
  const errors: string[] = [];
  if (!input.projectId) errors.push("Pilih project.");
  if (!input.fullName) errors.push("Nama lengkap wajib diisi.");
  if (!input.phone) errors.push("Nomor HP wajib diisi.");
  if (!input.address) errors.push("Alamat wajib diisi.");
  if (input.nik && !/^\d{16}$/.test(input.nik)) errors.push("NIK harus 16 digit angka.");
  return errors;
}
```

- [ ] **Step 4: Implement booking repository**

Create `lib/bookings/repository.ts`:

```ts
import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { bookingNotes, bookings, projects } from "../../db/schema";
import type { BookingInput } from "./validation";

export async function listActiveProjects() {
  return db.select().from(projects).where(eq(projects.active, true)).orderBy(projects.name);
}

export async function createCustomerBooking(customerId: string, input: BookingInput) {
  const [booking] = await db
    .insert(bookings)
    .values({
      id: crypto.randomUUID(),
      customerId,
      projectId: input.projectId,
      fullName: input.fullName,
      phone: input.phone,
      nik: input.nik,
      address: input.address,
      incomeRange: input.incomeRange,
      preferredVisitDate: input.preferredVisitDate ?? null,
      note: input.note,
      status: "new",
    })
    .returning();
  return booking;
}

export async function listCustomerBookings(customerId: string) {
  return db.select().from(bookings).where(eq(bookings.customerId, customerId)).orderBy(desc(bookings.createdAt));
}

export async function getCustomerBooking(customerId: string, bookingId: string) {
  const [booking] = await db.select().from(bookings).where(and(eq(bookings.id, bookingId), eq(bookings.customerId, customerId))).limit(1);
  return booking ?? null;
}

export async function listSalesBookings() {
  return db.select().from(bookings).orderBy(desc(bookings.createdAt));
}

export async function getSalesBooking(bookingId: string) {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  return booking ?? null;
}

export async function updateBookingStatus(bookingId: string, status: typeof bookings.$inferSelect.status, assignedSalesId?: string) {
  const [booking] = await db
    .update(bookings)
    .set({ status, assignedSalesId, updatedAt: new Date() })
    .where(eq(bookings.id, bookingId))
    .returning();
  return booking ?? null;
}

export async function addBookingNote(bookingId: string, authorId: string, note: string) {
  const [row] = await db.insert(bookingNotes).values({ id: crypto.randomUUID(), bookingId, authorId, note }).returning();
  return row;
}
```

- [ ] **Step 5: Verify booking validation tests pass**

Run:

```bash
npm test -- tests/booking-validation.test.ts
```

Expected: PASS.

---

### Task 5: Customer Dashboard and Booking Pages

**Files:**
- Create: `app/dashboard/page.tsx`
- Create: `app/dashboard/layout.tsx`
- Create: `app/dashboard/bookings/page.tsx`
- Create: `app/dashboard/bookings/new/page.tsx`
- Create: `app/dashboard/bookings/[id]/page.tsx`
- Create: `app/dashboard/bookings/actions.ts`

**Interfaces:**
- Consumes: `requireUser`, `requireRole`, booking repository and validation helpers.
- Produces: customer dashboard and booking form.

- [ ] **Step 1: Implement role router page**

Create `app/dashboard/page.tsx`:

```tsx
import { redirect } from "next/navigation";
import { requireUser } from "../../lib/auth/current-user";

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "admin") redirect("/admin");
  if (user.role === "sales") redirect("/sales/bookings");
  redirect("/dashboard/bookings");
}
```

- [ ] **Step 2: Implement dashboard shell**

Create `app/dashboard/layout.tsx`:

```tsx
import Link from "next/link";
import { requireUser } from "../../lib/auth/current-user";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <main className="min-h-screen bg-[#f6f7f5] text-[#151515]">
      <nav className="border-b border-[#dedfd8] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-semibold">Meka Asia</Link>
          <div className="flex items-center gap-4 text-sm"><span>{user.name} · {user.role}</span><a href="/logout" className="text-[#024ad8]">Logout</a></div>
        </div>
      </nav>
      <div className="mx-auto max-w-7xl px-5 py-8">{children}</div>
    </main>
  );
}
```

- [ ] **Step 3: Implement booking action**

Create `app/dashboard/bookings/actions.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { requireRole } from "../../../lib/auth/current-user";
import { createCustomerBooking } from "../../../lib/bookings/repository";
import { bookingInputFromForm, validateBookingInput } from "../../../lib/bookings/validation";

export type BookingActionState = { errors: string[] };

export async function createBookingAction(_state: BookingActionState, formData: FormData): Promise<BookingActionState> {
  const user = await requireRole("customer");
  const input = bookingInputFromForm(formData);
  const errors = validateBookingInput(input);
  if (errors.length > 0) return { errors };
  const booking = await createCustomerBooking(user.id, input);
  redirect(`/dashboard/bookings/${booking.id}`);
}
```

- [ ] **Step 4: Implement customer booking list**

Create `app/dashboard/bookings/page.tsx`:

```tsx
import Link from "next/link";
import { requireRole } from "../../../lib/auth/current-user";
import { listCustomerBookings } from "../../../lib/bookings/repository";

export default async function CustomerBookingsPage() {
  const user = await requireRole("customer");
  const bookings = await listCustomerBookings(user.id);
  return (
    <section>
      <div className="flex items-center justify-between gap-4"><h1 className="text-3xl font-semibold">Booking Saya</h1><Link href="/dashboard/bookings/new" className="rounded-lg bg-[#024ad8] px-4 py-2 text-sm font-semibold text-white">Booking Baru</Link></div>
      <div className="mt-6 grid gap-3">
        {bookings.map((booking) => <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="rounded-xl border border-[#dedfd8] bg-white p-5"><div className="font-semibold">{booking.fullName}</div><div className="mt-1 text-sm text-[#62635d]">Status: {booking.status}</div></Link>)}
        {bookings.length === 0 ? <p className="rounded-xl border border-[#dedfd8] bg-white p-5 text-sm text-[#62635d]">Belum ada booking.</p> : null}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Implement new booking form**

Create `app/dashboard/bookings/new/page.tsx`:

```tsx
import { requireRole } from "../../../../lib/auth/current-user";
import { listActiveProjects } from "../../../../lib/bookings/repository";
import { createBookingAction } from "../actions";

export default async function NewBookingPage() {
  await requireRole("customer");
  const projects = await listActiveProjects();
  return (
    <section className="max-w-2xl">
      <h1 className="text-3xl font-semibold">Booking Perumahan</h1>
      <form action={createBookingAction.bind(null, { errors: [] })} className="mt-6 space-y-4 rounded-xl border border-[#dedfd8] bg-white p-6">
        <label className="block text-sm font-medium">Project<select name="projectId" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2">{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
        <label className="block text-sm font-medium">Nama Lengkap<input name="fullName" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
        <label className="block text-sm font-medium">Nomor HP<input name="phone" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
        <label className="block text-sm font-medium">NIK opsional<input name="nik" className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
        <label className="block text-sm font-medium">Alamat<textarea name="address" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
        <label className="block text-sm font-medium">Range Penghasilan opsional<input name="incomeRange" className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
        <label className="block text-sm font-medium">Tanggal Survey opsional<input name="preferredVisitDate" type="date" className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
        <label className="block text-sm font-medium">Catatan<textarea name="note" className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
        <button className="rounded-lg bg-[#024ad8] px-4 py-3 text-sm font-semibold text-white" type="submit">Kirim Booking</button>
      </form>
    </section>
  );
}
```

- [ ] **Step 6: Implement customer booking detail**

Create `app/dashboard/bookings/[id]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { requireRole } from "../../../../lib/auth/current-user";
import { getCustomerBooking } from "../../../../lib/bookings/repository";

export default async function CustomerBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("customer");
  const { id } = await params;
  const booking = await getCustomerBooking(user.id, id);
  if (!booking) notFound();
  return (
    <section className="max-w-3xl rounded-xl border border-[#dedfd8] bg-white p-6">
      <p className="text-sm font-medium text-[#024ad8]">Status: {booking.status}</p>
      <h1 className="mt-3 text-3xl font-semibold">{booking.fullName}</h1>
      <dl className="mt-6 grid gap-3 text-sm text-[#62635d]"><div><dt>Nomor HP</dt><dd className="text-[#151515]">{booking.phone}</dd></div><div><dt>Alamat</dt><dd className="text-[#151515]">{booking.address}</dd></div></dl>
    </section>
  );
}
```

---

### Task 6: Sales Dashboard

**Files:**
- Create: `app/sales/layout.tsx`
- Create: `app/sales/bookings/page.tsx`
- Create: `app/sales/bookings/[id]/page.tsx`
- Create: `app/sales/bookings/[id]/actions.ts`

**Interfaces:**
- Consumes: sales role guard and booking repository.
- Produces: sales booking queue, status update, and notes.

- [ ] **Step 1: Implement sales layout**

Create `app/sales/layout.tsx`:

```tsx
import Link from "next/link";
import { requireRole } from "../../lib/auth/current-user";

export default async function SalesLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("sales", "admin");
  return (
    <main className="min-h-screen bg-[#f6f7f5] text-[#151515]">
      <nav className="border-b border-[#dedfd8] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-semibold">Meka Asia</Link>
          <div className="flex items-center gap-4 text-sm"><span>{user.name} · {user.role}</span><a href="/logout" className="text-[#024ad8]">Logout</a></div>
        </div>
      </nav>
      <div className="mx-auto max-w-7xl px-5 py-8">{children}</div>
    </main>
  );
}
```

- [ ] **Step 2: Implement sales booking list**

Create `app/sales/bookings/page.tsx`:

```tsx
import Link from "next/link";
import { requireRole } from "../../../lib/auth/current-user";
import { listSalesBookings } from "../../../lib/bookings/repository";

export default async function SalesBookingsPage() {
  await requireRole("sales", "admin");
  const bookings = await listSalesBookings();
  return (
    <section>
      <h1 className="text-3xl font-semibold">Booking Customer</h1>
      <div className="mt-6 grid gap-3">{bookings.map((booking) => <Link key={booking.id} href={`/sales/bookings/${booking.id}`} className="rounded-xl border border-[#dedfd8] bg-white p-5"><div className="font-semibold">{booking.fullName}</div><div className="mt-1 text-sm text-[#62635d]">{booking.phone} · {booking.status}</div></Link>)}</div>
    </section>
  );
}
```

- [ ] **Step 3: Implement sales actions**

Create `app/sales/bookings/[id]/actions.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "../../../../lib/auth/current-user";
import { addBookingNote, updateBookingStatus } from "../../../../lib/bookings/repository";

const allowedStatuses = ["new", "contacted", "site_visit", "reserved", "rejected", "cancelled"] as const;

export async function updateSalesBookingAction(bookingId: string, formData: FormData) {
  const user = await requireRole("sales", "admin");
  const status = String(formData.get("status"));
  if (!allowedStatuses.includes(status as (typeof allowedStatuses)[number])) return;
  await updateBookingStatus(bookingId, status as (typeof allowedStatuses)[number], user.id);
  revalidatePath(`/sales/bookings/${bookingId}`);
}

export async function addSalesNoteAction(bookingId: string, formData: FormData) {
  const user = await requireRole("sales", "admin");
  const note = String(formData.get("note") ?? "").trim();
  if (!note) return;
  await addBookingNote(bookingId, user.id, note);
  revalidatePath(`/sales/bookings/${bookingId}`);
}
```

- [ ] **Step 4: Implement sales booking detail**

Create `app/sales/bookings/[id]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { requireRole } from "../../../../lib/auth/current-user";
import { getSalesBooking } from "../../../../lib/bookings/repository";
import { addSalesNoteAction, updateSalesBookingAction } from "./actions";

const statuses = ["new", "contacted", "site_visit", "reserved", "rejected", "cancelled"];

export default async function SalesBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("sales", "admin");
  const { id } = await params;
  const booking = await getSalesBooking(id);
  if (!booking) notFound();

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <article className="rounded-xl border border-[#dedfd8] bg-white p-6">
        <p className="text-sm font-medium text-[#024ad8]">Status: {booking.status}</p>
        <h1 className="mt-3 text-3xl font-semibold">{booking.fullName}</h1>
        <dl className="mt-6 grid gap-3 text-sm text-[#62635d]"><div><dt>Nomor HP</dt><dd className="text-[#151515]">{booking.phone}</dd></div><div><dt>Alamat</dt><dd className="text-[#151515]">{booking.address}</dd></div><div><dt>Catatan</dt><dd className="text-[#151515]">{booking.note ?? "-"}</dd></div></dl>
      </article>
      <aside className="space-y-4">
        <form action={updateSalesBookingAction.bind(null, booking.id)} className="rounded-xl border border-[#dedfd8] bg-white p-5">
          <label className="block text-sm font-medium">Status<select name="status" defaultValue={booking.status} className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2">{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
          <button type="submit" className="mt-4 rounded-lg bg-[#024ad8] px-4 py-2 text-sm font-semibold text-white">Update Status</button>
        </form>
        <form action={addSalesNoteAction.bind(null, booking.id)} className="rounded-xl border border-[#dedfd8] bg-white p-5">
          <label className="block text-sm font-medium">Catatan Follow-up<textarea name="note" required className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2" /></label>
          <button type="submit" className="mt-4 rounded-lg bg-[#151515] px-4 py-2 text-sm font-semibold text-white">Tambah Catatan</button>
        </form>
      </aside>
    </section>
  );
}
```

---

### Task 7: Admin Dashboard and Role Management

**Files:**
- Create: `app/admin/layout.tsx`
- Create: `app/admin/page.tsx`
- Create: `app/admin/bookings/page.tsx`
- Create: `app/admin/users/page.tsx`
- Create: `app/admin/users/actions.ts`
- Create: `lib/admin/repository.ts`
- Test: `tests/admin-validation.test.ts`

**Interfaces:**
- Consumes: admin role guard and Drizzle schema.
- Produces: admin dashboards and user role update action.

- [ ] **Step 1: Write failing admin validation test**

Create `tests/admin-validation.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { isAppRole } from "../lib/admin/repository";

test("isAppRole accepts only fixed roles", () => {
  assert.equal(isAppRole("customer"), true);
  assert.equal(isAppRole("sales"), true);
  assert.equal(isAppRole("admin"), true);
  assert.equal(isAppRole("owner"), false);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/admin-validation.test.ts
```

Expected: FAIL because admin repository does not exist.

- [ ] **Step 3: Implement admin repository**

Create `lib/admin/repository.ts`:

```ts
import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { bookings, users } from "../../db/schema";
import type { AppRole } from "../auth/current-user";

const roles = ["customer", "sales", "admin"] as const;

export function isAppRole(value: string): value is AppRole {
  return roles.includes(value as AppRole);
}

export async function listUsers() {
  return db.select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt));
}

export async function updateUserRole(userId: string, role: AppRole) {
  const [user] = await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, userId)).returning();
  return user ?? null;
}

export async function listAdminBookings() {
  return db.select().from(bookings).orderBy(desc(bookings.createdAt));
}
```

- [ ] **Step 4: Verify admin validation passes**

Run:

```bash
npm test -- tests/admin-validation.test.ts
```

Expected: PASS.

- [ ] **Step 5: Implement admin layout and dashboard**

Create `app/admin/layout.tsx`:

```tsx
import Link from "next/link";
import { requireRole } from "../../lib/auth/current-user";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("admin");
  return (
    <main className="min-h-screen bg-[#f6f7f5] text-[#151515]">
      <nav className="border-b border-[#dedfd8] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-semibold">Meka Asia Admin</Link>
          <div className="flex items-center gap-4 text-sm"><span>{user.name} · admin</span><a href="/logout" className="text-[#024ad8]">Logout</a></div>
        </div>
      </nav>
      <div className="mx-auto max-w-7xl px-5 py-8">{children}</div>
    </main>
  );
}
```

Create `app/admin/page.tsx`:

```tsx
import Link from "next/link";
import { requireRole } from "../../lib/auth/current-user";

export default async function AdminPage() {
  await requireRole("admin");
  return (
    <section>
      <h1 className="text-3xl font-semibold">Admin Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/admin/bookings" className="rounded-xl border border-[#dedfd8] bg-white p-6 font-semibold">Kelola Booking</Link>
        <Link href="/admin/users" className="rounded-xl border border-[#dedfd8] bg-white p-6 font-semibold">Kelola User</Link>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Implement admin users page and action**

Create `app/admin/users/actions.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "../../../lib/auth/current-user";
import { isAppRole, updateUserRole } from "../../../lib/admin/repository";

export async function updateUserRoleAction(formData: FormData) {
  await requireRole("admin");
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!userId || !isAppRole(role)) return;
  await updateUserRole(userId, role);
  revalidatePath("/admin/users");
}
```

Create `app/admin/users/page.tsx`:

```tsx
import { requireRole } from "../../../lib/auth/current-user";
import { listUsers } from "../../../lib/admin/repository";
import { updateUserRoleAction } from "./actions";

const roles = ["customer", "sales", "admin"];

export default async function AdminUsersPage() {
  await requireRole("admin");
  const users = await listUsers();
  return (
    <section>
      <h1 className="text-3xl font-semibold">Kelola User</h1>
      <div className="mt-6 divide-y divide-[#dedfd8] rounded-xl border border-[#dedfd8] bg-white">
        {users.map((user) => (
          <form key={user.id} action={updateUserRoleAction} className="grid gap-3 p-5 md:grid-cols-[1fr_180px_120px] md:items-center">
            <input type="hidden" name="userId" value={user.id} />
            <div><p className="font-semibold">{user.name}</p><p className="text-sm text-[#62635d]">{user.email}</p></div>
            <select name="role" defaultValue={user.role} className="rounded-lg border border-[#dedfd8] px-3 py-2">{roles.map((role) => <option key={role} value={role}>{role}</option>)}</select>
            <button className="rounded-lg bg-[#024ad8] px-4 py-2 text-sm font-semibold text-white">Simpan</button>
          </form>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 7: Implement admin bookings page**

Create `app/admin/bookings/page.tsx`:

```tsx
import { requireRole } from "../../../lib/auth/current-user";
import { listAdminBookings } from "../../../lib/admin/repository";

export default async function AdminBookingsPage() {
  await requireRole("admin");
  const bookings = await listAdminBookings();
  return (
    <section>
      <h1 className="text-3xl font-semibold">Semua Booking</h1>
      <div className="mt-6 grid gap-3">
        {bookings.map((booking) => <article key={booking.id} className="rounded-xl border border-[#dedfd8] bg-white p-5"><div className="font-semibold">{booking.fullName}</div><div className="mt-1 text-sm text-[#62635d]">{booking.phone} · {booking.status}</div></article>)}
        {bookings.length === 0 ? <p className="rounded-xl border border-[#dedfd8] bg-white p-5 text-sm text-[#62635d]">Belum ada booking.</p> : null}
      </div>
    </section>
  );
}
```

---

### Task 8: First Admin Seed and Final Verification

**Files:**
- Create: `scripts/create-admin.ts`
- Modify: `package.json`
- Modify: `README.md`

**Interfaces:**
- Consumes: Drizzle DB, password hashing, users table.
- Produces: `npm run admin:create` script.

- [ ] **Step 1: Create admin seed script**

Create `scripts/create-admin.ts`:

```ts
import "dotenv/config";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { users } from "../db/schema";
import { hashPassword } from "../lib/auth/password";

const name = process.env.ADMIN_NAME;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) throw new Error("DATABASE_URL is required.");
if (!name || !email || !password) throw new Error("ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required.");
if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");

const pool = new Pool({ connectionString });
const db = drizzle(pool);

const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
if (existing) {
  await db.update(users).set({ role: "admin", updatedAt: new Date() }).where(eq(users.id, existing.id));
} else {
  await db.insert(users).values({
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: await hashPassword(password),
    role: "admin",
  });
}

await pool.end();
```

- [ ] **Step 2: Add script**

Add to `package.json` scripts:

```json
{
  "admin:create": "tsx scripts/create-admin.ts"
}
```

- [ ] **Step 3: Update README**

Add PostgreSQL setup commands:

```md
## Database Setup

Copy `.env.example` to `.env` and set `DATABASE_URL`.

Run:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
ADMIN_NAME="Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="password123" npm run admin:create
```
```

- [ ] **Step 4: Run all tests**

Run:

```bash
npm test
```

Expected: PASS.

- [ ] **Step 5: Run lint**

Run:

```bash
npm run lint
```

Expected: PASS.

- [ ] **Step 6: Run production build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 7: Manual smoke with PostgreSQL**

With a valid PostgreSQL `DATABASE_URL`, run:

```bash
npm run db:migrate
npm run db:seed
npm run admin:create
npm run dev
```

Expected manual flow:

- `/register` creates a customer.
- `/login` logs in the customer.
- Customer creates booking at `/dashboard/bookings/new`.
- Customer sees only their booking at `/dashboard/bookings`.
- Admin logs in and changes a user role at `/admin/users`.
- Sales user logs in and updates booking status at `/sales/bookings/[id]`.
