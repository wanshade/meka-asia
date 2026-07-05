# Dashboard UI and JWT Cookie Session Redesign

**Goal:** Redesign the role dashboards with a popular SaaS dashboard layout and replace the opaque session cookie with a signed HttpOnly JWT cookie backed by the existing PostgreSQL session table.

**Approved approach:** Use a shadcn/ui-inspired dashboard shell built with existing Tailwind CSS and Lucide icons only. Use a hybrid JWT session: the cookie stores a signed JWT, while PostgreSQL `sessions` rows remain the revocation source of truth.

## Current Context

- App is a standard Next.js 16 App Router project.
- Existing auth uses email/password with Node `crypto.scrypt`.
- Existing session cookie stores a random opaque token in `meka_session`.
- Existing PostgreSQL `sessions` table stores `tokenHash`, `userId`, `expiresAt`, `createdAt`.
- Existing dashboards are functional but visually basic:
  - `/dashboard/**` for customers
  - `/sales/**` for sales/admin booking operations
  - `/admin/**` for admin users/bookings
- Existing dependencies already include Tailwind CSS and `lucide-react`.

## Dashboard UI Direction

Use a shadcn/ui-style SaaS/admin dashboard pattern without installing shadcn/ui.

Core layout:

- Desktop: persistent left sidebar + main content column.
- Mobile: topbar with navigation links collapsed into a simple stacked menu section.
- Top content bar: page title area, user identity, role badge, logout link.
- Content area: cards, tables, forms, and empty states.

Visual tokens:

- Background: `#f6f7f5`
- Surface: `#ffffff`
- Primary: `#024ad8`
- Primary hover: `#0e3191`
- Text: `#151515`
- Muted text: `#62635d`
- Border: `#dedfd8`
- Sidebar background: `#101828`.
- Radius: `rounded-xl` and `rounded-2xl`.
- Elevation: subtle border + soft shadow; avoid heavy glass/blur.

Accessibility/UX requirements:

- All interactive targets minimum 44px height.
- Visible focus rings.
- Labels are visible; no placeholder-only fields.
- Status is not represented by color alone; badges include text.
- Layout must work on 375px mobile width without horizontal scroll.
- Do not use emoji as icons; use Lucide icons only.

## Dashboard Components

Create reusable components under `components/dashboard/`:

- `AppShell.tsx`: shared role-aware dashboard frame.
- `StatCard.tsx`: metric card with label/value/helper text.
- `DataCard.tsx`: generic bordered content section.
- `StatusBadge.tsx`: booking status badge with accessible text.
- `EmptyState.tsx`: empty list state with optional action.
- `FormField.tsx`: label + helper/error + field wrapper.
- `SubmitButton.tsx`: consistent primary submit button styling.

Navigation per role:

- Customer:
  - Dashboard -> `/dashboard`
  - Booking Saya -> `/dashboard/bookings`
  - Booking Baru -> `/dashboard/bookings/new`
- Sales:
  - Booking Customer -> `/sales/bookings`
- Admin:
  - Overview -> `/admin`
  - Semua Booking -> `/admin/bookings`
  - User -> `/admin/users`

## Pages to Restyle

Restyle without changing business behavior:

- `app/dashboard/layout.tsx`
- `app/dashboard/bookings/page.tsx`
- `app/dashboard/bookings/new/page.tsx`
- `app/dashboard/bookings/[id]/page.tsx`
- `app/sales/layout.tsx`
- `app/sales/bookings/page.tsx`
- `app/sales/bookings/[id]/page.tsx`
- `app/admin/layout.tsx`
- `app/admin/page.tsx`
- `app/admin/bookings/page.tsx`
- `app/admin/users/page.tsx`

Keep existing routes and server actions intact.

## JWT Cookie Session Design

Replace the opaque cookie value with a signed JWT stored in the existing `meka_session` cookie.

JWT payload fields:

- `sub`: user ID
- `sid`: session row ID
- `role`: `customer`, `sales`, or `admin`
- `email`: user email
- `name`: user display name
- `exp`: Unix timestamp seconds

JWT signing:

- Use native Node `crypto.createHmac("sha256", secret)`.
- No `jsonwebtoken` or `jose` dependency.
- Add `JWT_SECRET` to `.env.example`.
- If `JWT_SECRET` is missing at runtime when creating/verifying a session, throw a clear server error.
- JWT format: base64url(header).base64url(payload).base64url(signature).
- Header: `{ "alg": "HS256", "typ": "JWT" }`.

Session storage:

- Continue using PostgreSQL `sessions` table.
- Store `sessions.id` as `sid` in the JWT.
- Store `tokenHash = sha256(jwt)` in the DB.
- Keep `expiresAt` in DB aligned with JWT `exp`.
- Logout deletes session row by JWT hash and clears cookie.

Session verification:

1. Read `meka_session` cookie.
2. Verify JWT format, signature, and `exp`.
3. Hash raw JWT and find matching `sessions.tokenHash` with matching `sid` and future `expiresAt`.
4. Join user row to confirm user still exists and role is current.
5. Return current DB role/name/email, not blindly trusting JWT role if the DB role changed.

Security requirements:

- Cookie remains `httpOnly`, `sameSite: "lax"`, `secure` in production, `path: "/"`.
- Do not put secrets, password hashes, NIK, address, or booking data in JWT.
- Do not use client-side localStorage/sessionStorage for auth.
- Role claim is a hint only; DB user row decides final authorization.
- Changing `JWT_SECRET` invalidates all existing cookies.

## Testing Strategy

Add focused Node tests:

- JWT signs and verifies a payload.
- JWT rejects tampered payload/signature.
- JWT rejects expired token.
- Missing `JWT_SECRET` returns a clear error path for sign/verify helpers.
- Dashboard nav builder returns correct nav items per role.
- `StatusBadge` maps all booking statuses to readable labels/classes.

Existing full verification remains:

```bash
npm test
npm run lint
npm run build
```

Manual smoke after implementation:

- Login as customer; dashboard uses new shell and nav.
- Login as sales; sales dashboard uses new shell and nav.
- Login as admin; admin dashboard uses new shell and nav.
- Logout clears JWT cookie and redirects.
- Tampered cookie does not authenticate.
