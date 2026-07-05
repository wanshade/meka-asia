import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("sales status update action does not assign admins to bookings", () => {
  const action = readFileSync("app/sales/bookings/[id]/actions.ts", "utf8");
  assert.match(action, /user\.role === "sales" \? user\.id : undefined/);

  const repository = readFileSync("lib/bookings/repository.ts", "utf8");
  assert.match(repository, /assignedSalesId === undefined/);
  assert.match(repository, /\? \{ status, updatedAt: new Date\(\) \}/);
  assert.match(repository, /: \{ status, assignedSalesId, updatedAt: new Date\(\) \}/);
});

test("sales-created booking action assigns the current sales user to the booking", () => {
  const action = readFileSync("app/sales/bookings/actions.ts", "utf8");
  assert.match(action, /createSalesBookingAction/);
  assert.match(action, /requireRole\("sales"\)/);
  assert.match(action, /createSalesBookingDraft\(\s*\{[\s\S]*salesId:\s*user\.id/);

  const repository = readFileSync("lib/bookings/repository.ts", "utf8");
  assert.match(repository, /function createSalesBookingDraft/);
  assert.match(repository, /assignedSalesId:\s*input\.salesId/);
});

test("admin booking assignment validates sales role and allows clearing", () => {
  const action = readFileSync("app/admin/bookings/actions.ts", "utf8");
  assert.match(action, /updateAdminBookingAssignmentAction/);
  assert.match(action, /adminBookingAssignmentFromForm/);
  assert.match(action, /updateBookingAssignment/);

  const repository = readFileSync("lib/admin/repository.ts", "utf8");
  assert.match(repository, /function adminBookingAssignmentFromForm/);
  assert.match(repository, /assignedSalesId: assignedSalesId \|\| null/);
  assert.match(repository, /function updateBookingAssignment/);
  assert.match(repository, /eq\(users\.role, "sales"\)/);
});

test("auth pages render returned action errors instead of void form wrappers", () => {
  const loginPage = readFileSync("app/(auth)/login/page.tsx", "utf8");
  const registerPage = readFileSync("app/(auth)/register/page.tsx", "utf8");

  assert.match(loginPage, /LoginForm/);
  assert.doesNotMatch(loginPage, /loginFormAction/);
  assert.match(registerPage, /RegisterForm/);
  assert.doesNotMatch(registerPage, /registerFormAction/);

  const loginForm = readFileSync("app/(auth)/login/form.tsx", "utf8");
  const registerForm = readFileSync("app/(auth)/register/form.tsx", "utf8");
  assert.match(loginForm, /useActionState/);
  assert.match(loginForm, /state\.error/);
  assert.match(registerForm, /useActionState/);
  assert.match(registerForm, /state\.error/);
});

test("session cookie has explicit persistent maxAge", () => {
  const session = readFileSync("lib/auth/session.ts", "utf8");

  assert.match(session, /const sessionSeconds = sessionDays \* 24 \* 60 \* 60/);
  assert.match(session, /maxAge: sessionSeconds/);
  assert.match(session, /expires: expiresAt/);
});
