# Dashboard JWT Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign role dashboards with a shadcn-style SaaS shell and switch session cookies to signed HttpOnly JWTs backed by PostgreSQL session revocation.

**Architecture:** Keep existing Next.js App Router routes and business actions. Add reusable dashboard components under `components/dashboard/`; layouts consume a shared `AppShell`. Add JWT helpers under `lib/auth/jwt.ts`; `lib/auth/session.ts` creates signed JWT cookies while the existing PostgreSQL `sessions` table remains the revocation source.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Lucide React, PostgreSQL, Drizzle ORM, Node `crypto` HMAC SHA-256, Node test runner.

## Global Constraints

- Approved approach: shadcn/ui-inspired dashboard shell built with existing Tailwind CSS and Lucide icons only.
- Do not install shadcn/ui, jose, jsonwebtoken, or other UI/JWT dependencies.
- JWT cookie remains HttpOnly, SameSite=Lax, Secure in production, path `/`.
- PostgreSQL `sessions` rows remain the revocation source of truth.
- JWT role claim is a hint only; DB user row decides final authorization.
- Do not change existing routes or business behavior.
- Dashboard must work at 375px mobile width without horizontal scroll.
- Use Lucide icons only; no emoji icons.
- No git commit steps: this workspace is not a git repository.

---

### Task 1: JWT Cookie Session Core

**Files:**
- Create: `lib/auth/jwt.ts`
- Modify: `lib/auth/session.ts`
- Modify: `lib/auth/current-user.ts`
- Modify: `.env.example`
- Test: `tests/jwt.test.ts`

**Interfaces:**
- Produces: `signJwt(payload, secret)`, `verifyJwt(token, secret, now?)`, `getJwtSecret(env?)`.
- Produces: cookie value containing signed JWT with `sub`, `sid`, `role`, `email`, `name`, `exp`.
- Consumes: existing `sessions` table and existing `users` table.

- [ ] **Step 1: Write failing JWT tests**

Create `tests/jwt.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { getJwtSecret, signJwt, verifyJwt } from "../lib/auth/jwt";

const payload = {
  sub: "user_1",
  sid: "session_1",
  role: "customer" as const,
  email: "customer@example.com",
  name: "Customer",
  exp: 2_000_000_000,
};

test("signJwt and verifyJwt roundtrip payload", () => {
  const token = signJwt(payload, "secret-value-with-length");
  assert.deepEqual(verifyJwt(token, "secret-value-with-length", 1_900_000_000), payload);
});

test("verifyJwt rejects tampered payload", () => {
  const token = signJwt(payload, "secret-value-with-length");
  const parts = token.split(".");
  const tamperedPayload = Buffer.from(JSON.stringify({ ...payload, role: "admin" })).toString("base64url");
  assert.equal(verifyJwt(`${parts[0]}.${tamperedPayload}.${parts[2]}`, "secret-value-with-length", 1_900_000_000), null);
});

test("verifyJwt rejects expired token", () => {
  const token = signJwt(payload, "secret-value-with-length");
  assert.equal(verifyJwt(token, "secret-value-with-length", 2_000_000_001), null);
});

test("getJwtSecret throws clear error when JWT_SECRET is missing", () => {
  assert.throws(() => getJwtSecret({}), /JWT_SECRET is required/);
});
```

- [ ] **Step 2: Run JWT test to verify it fails**

Run:

```bash
npm test -- tests/jwt.test.ts
```

Expected: FAIL because `lib/auth/jwt.ts` does not exist.

- [ ] **Step 3: Implement JWT helper**

Create `lib/auth/jwt.ts`:

```ts
import { createHmac, timingSafeEqual } from "node:crypto";
import type { AppRole } from "./current-user";

export type SessionJwtPayload = {
  sub: string;
  sid: string;
  role: AppRole;
  email: string;
  name: string;
  exp: number;
};

const header = { alg: "HS256", typ: "JWT" } as const;

function encodeJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function sign(input: string, secret: string): string {
  return createHmac("sha256", secret).update(input).digest("base64url");
}

function isAppRole(value: unknown): value is AppRole {
  return value === "customer" || value === "sales" || value === "admin";
}

export function getJwtSecret(env: Record<string, string | undefined> = process.env): string {
  const secret = env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required for session cookies.");
  return secret;
}

export function signJwt(payload: SessionJwtPayload, secret: string): string {
  const unsigned = `${encodeJson(header)}.${encodeJson(payload)}`;
  return `${unsigned}.${sign(unsigned, secret)}`;
}

export function verifyJwt(token: string, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): SessionJwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedPayload, signature] = parts;
  const unsigned = `${encodedHeader}.${encodedPayload}`;
  const expected = sign(unsigned, secret);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object") return null;
  const value = parsed as Partial<SessionJwtPayload>;
  if (typeof value.sub !== "string") return null;
  if (typeof value.sid !== "string") return null;
  if (!isAppRole(value.role)) return null;
  if (typeof value.email !== "string") return null;
  if (typeof value.name !== "string") return null;
  if (typeof value.exp !== "number" || value.exp <= nowSeconds) return null;

  return { sub: value.sub, sid: value.sid, role: value.role, email: value.email, name: value.name, exp: value.exp };
}
```

- [ ] **Step 4: Run JWT test to verify it passes**

Run:

```bash
npm test -- tests/jwt.test.ts
```

Expected: PASS.

- [ ] **Step 5: Add JWT_SECRET to env example**

Modify `.env.example`:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/meka
SESSION_COOKIE_NAME=meka_session
JWT_SECRET=replace-with-a-long-random-secret
NODE_ENV=development
```

- [ ] **Step 6: Update session creation to issue JWT**

Modify `lib/auth/session.ts` so `createSession` accepts user claims and stores hash of JWT:

```ts
export async function createSession(user: { id: string; role: AppRole; email: string; name: string }): Promise<void> {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + sessionDays * 24 * 60 * 60 * 1000);
  const token = signJwt(
    {
      sub: user.id,
      sid: sessionId,
      role: user.role,
      email: user.email,
      name: user.name,
      exp: Math.floor(expiresAt.getTime() / 1000),
    },
    getJwtSecret(),
  );

  await db.insert(sessions).values({
    id: sessionId,
    userId: user.id,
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
```

- [ ] **Step 7: Update current user verification**

Modify `lib/auth/current-user.ts` so `getCurrentUser()` verifies JWT first, then verifies DB session row by `sid`, token hash, expiry, and user join. Return the DB row role/name/email.

- [ ] **Step 8: Update login/register session calls**

Modify `app/(auth)/actions.ts` calls from `createSession(user.id)` to pass user claims. Registration insert returning must include `id`, `name`, `email`, and `role`.

- [ ] **Step 9: Run auth tests**

Run:

```bash
npm test -- tests/jwt.test.ts tests/auth.test.ts tests/auth-actions.test.ts
```

Expected: PASS.

---

### Task 2: Dashboard Component System

**Files:**
- Create: `components/dashboard/navigation.ts`
- Create: `components/dashboard/AppShell.tsx`
- Create: `components/dashboard/StatCard.tsx`
- Create: `components/dashboard/DataCard.tsx`
- Create: `components/dashboard/StatusBadge.tsx`
- Create: `components/dashboard/EmptyState.tsx`
- Create: `components/dashboard/FormField.tsx`
- Create: `components/dashboard/SubmitButton.tsx`
- Test: `tests/dashboard-components.test.ts`

**Interfaces:**
- Produces: `getDashboardNav(role)`.
- Produces: shared dashboard UI components consumed by customer/sales/admin pages.

- [ ] **Step 1: Write failing dashboard component tests**

Create `tests/dashboard-components.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { getDashboardNav } from "../components/dashboard/navigation";
import { bookingStatusLabels, bookingStatusStyles } from "../components/dashboard/StatusBadge";

test("getDashboardNav returns role-specific nav", () => {
  assert.deepEqual(getDashboardNav("customer").map((item) => item.href), ["/dashboard", "/dashboard/bookings", "/dashboard/bookings/new"]);
  assert.deepEqual(getDashboardNav("sales").map((item) => item.href), ["/sales/bookings"]);
  assert.deepEqual(getDashboardNav("admin").map((item) => item.href), ["/admin", "/admin/bookings", "/admin/users"]);
});

test("StatusBadge has readable labels and styles for all booking statuses", () => {
  const statuses = ["new", "contacted", "site_visit", "reserved", "rejected", "cancelled"] as const;
  for (const status of statuses) {
    assert.equal(typeof bookingStatusLabels[status], "string");
    assert.equal(bookingStatusLabels[status].length > 0, true);
    assert.equal(bookingStatusStyles[status].includes("border"), true);
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/dashboard-components.test.ts
```

Expected: FAIL because dashboard component modules do not exist.

- [ ] **Step 3: Implement navigation helper**

Create `components/dashboard/navigation.ts`:

```ts
import type { AppRole } from "../../lib/auth/current-user";

export type DashboardNavItem = {
  label: string;
  href: string;
};

export function getDashboardNav(role: AppRole): DashboardNavItem[] {
  if (role === "admin") {
    return [
      { label: "Overview", href: "/admin" },
      { label: "Semua Booking", href: "/admin/bookings" },
      { label: "User", href: "/admin/users" },
    ];
  }
  if (role === "sales") {
    return [{ label: "Booking Customer", href: "/sales/bookings" }];
  }
  return [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Booking Saya", href: "/dashboard/bookings" },
    { label: "Booking Baru", href: "/dashboard/bookings/new" },
  ];
}
```

- [ ] **Step 4: Implement StatusBadge**

Create `components/dashboard/StatusBadge.tsx`:

```tsx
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
  return <span className={`inline-flex min-h-7 items-center rounded-full border px-2.5 text-xs font-semibold ${bookingStatusStyles[status]}`}>{bookingStatusLabels[status]}</span>;
}
```

- [ ] **Step 5: Implement AppShell**

Create `components/dashboard/AppShell.tsx`:

```tsx
import Link from "next/link";
import { Building2, LogOut } from "lucide-react";
import type { CurrentUser } from "../../lib/auth/current-user";
import { getDashboardNav } from "./navigation";

export function AppShell({ user, title, children }: { user: CurrentUser; title: string; children: React.ReactNode }) {
  const nav = getDashboardNav(user.role);
  return (
    <main className="min-h-dvh bg-[#f6f7f5] text-[#151515] lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-white/10 bg-[#101828] text-white lg:block">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-6"><Building2 size={22} /><div><p className="font-semibold">Meka Asia</p><p className="text-xs text-white/55">Dashboard</p></div></div>
        <nav className="space-y-1 p-4">{nav.map((item) => <Link key={item.href} href={item.href} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-white/72 transition hover:bg-white/10 hover:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white">{item.label}</Link>)}</nav>
      </aside>
      <section className="min-w-0">
        <header className="border-b border-[#dedfd8] bg-white px-5 py-4 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#024ad8]">{user.role}</p><h1 className="mt-1 text-2xl font-semibold">{title}</h1></div>
            <div className="flex flex-wrap items-center gap-3 text-sm"><span className="rounded-full border border-[#dedfd8] bg-[#f6f7f5] px-3 py-2">{user.name}</span><a href="/logout" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#151515] px-4 font-semibold text-white"><LogOut size={16} /> Logout</a></div>
          </div>
          <nav className="mt-4 flex gap-2 overflow-x-auto lg:hidden">{nav.map((item) => <Link key={item.href} href={item.href} className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-[#dedfd8] bg-white px-4 text-sm font-medium">{item.label}</Link>)}</nav>
        </header>
        <div className="px-5 py-6 lg:px-8 lg:py-8">{children}</div>
      </section>
    </main>
  );
}
```

- [ ] **Step 6: Implement simple component wrappers**

Create `components/dashboard/DataCard.tsx`:

```tsx
export function DataCard({ title, children, action }: { title?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="rounded-2xl border border-[#dedfd8] bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between gap-4">{title ? <h2 className="text-lg font-semibold">{title}</h2> : <span />}{action}</div>{children}</section>;
}
```

Create `components/dashboard/StatCard.tsx`:

```tsx
export function StatCard({ label, value, helper }: { label: string; value: string | number; helper?: string }) {
  return <article className="rounded-2xl border border-[#dedfd8] bg-white p-5 shadow-sm"><p className="text-sm text-[#62635d]">{label}</p><p className="mt-3 text-3xl font-semibold">{value}</p>{helper ? <p className="mt-2 text-sm text-[#62635d]">{helper}</p> : null}</article>;
}
```

Create `components/dashboard/EmptyState.tsx`:

```tsx
export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-[#dedfd8] bg-white p-8 text-center"><h2 className="text-lg font-semibold">{title}</h2><p className="mx-auto mt-2 max-w-md text-sm text-[#62635d]">{body}</p>{action ? <div className="mt-5">{action}</div> : null}</div>;
}
```

Create `components/dashboard/FormField.tsx`:

```tsx
export function FormField({ label, children, helper }: { label: string; children: React.ReactNode; helper?: string }) {
  return <label className="block text-sm font-medium"><span>{label}</span><div className="mt-2">{children}</div>{helper ? <p className="mt-1 text-xs text-[#62635d]">{helper}</p> : null}</label>;
}
```

Create `components/dashboard/SubmitButton.tsx`:

```tsx
export function SubmitButton({ children }: { children: React.ReactNode }) {
  return <button className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#024ad8] px-5 text-sm font-semibold text-white transition hover:bg-[#0e3191] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#024ad8]" type="submit">{children}</button>;
}
```

- [ ] **Step 7: Run dashboard component test**

Run:

```bash
npm test -- tests/dashboard-components.test.ts
```

Expected: PASS.

---

### Task 3: Apply Dashboard Shell and Components

**Files:**
- Modify: `app/dashboard/layout.tsx`
- Modify: `app/sales/layout.tsx`
- Modify: `app/admin/layout.tsx`
- Modify: dashboard/sales/admin pages listed in the spec.

**Interfaces:**
- Consumes: `AppShell`, `DataCard`, `EmptyState`, `FormField`, `SubmitButton`, `StatusBadge`, `StatCard`.
- Produces: visually consistent dashboard pages without changing existing server actions.

- [ ] **Step 1: Update layouts to AppShell**

Use `AppShell` in all three layouts:

```tsx
import { AppShell } from "../../components/dashboard/AppShell";
import { requireUser } from "../../lib/auth/current-user";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <AppShell user={user} title="Dashboard">{children}</AppShell>;
}
```

For sales use `requireRole("sales", "admin")` and title `Sales Dashboard`. For admin use `requireRole("admin")` and title `Admin Dashboard`.

- [ ] **Step 2: Restyle list/detail/form pages**

Update pages to use dashboard components:

- booking list pages wrap content in `DataCard`.
- empty booking lists use `EmptyState`.
- status text uses `StatusBadge`.
- forms use `FormField` and `SubmitButton`.
- admin overview uses `StatCard`/`DataCard` links.

Preserve all `action={...}` bindings, route URLs, and authorization guards.

- [ ] **Step 3: Run route type/build check**

Run:

```bash
npm run build
```

Expected: PASS.

---

### Task 4: Final Verification and Smoke

**Files:**
- No planned source edits.

**Interfaces:**
- Consumes: all prior tasks.
- Produces: verification evidence for JWT sessions and dashboard UI.

- [ ] **Step 1: Run full tests**

Run:

```bash
npm test
```

Expected: PASS.

- [ ] **Step 2: Run lint**

Run:

```bash
npm run lint
```

Expected: PASS.

- [ ] **Step 3: Run build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 4: Manual browser smoke**

With `DATABASE_URL` and `JWT_SECRET` set, run app and verify:

- Login as customer; cookie `meka_session` looks like JWT with three dot-separated parts.
- Customer dashboard displays sidebar/topbar shell.
- Login as sales; sales nav shows `Booking Customer`.
- Login as admin; admin nav shows `Overview`, `Semua Booking`, `User`.
- Logout clears `meka_session` cookie.
- Tampering with one JWT payload character causes `/dashboard` to redirect to `/login`.
