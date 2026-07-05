import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dashboardControlClassName, dashboardTextareaClassName } from "../components/dashboard/formControls";

test("dashboard form controls meet touch target minimums", () => {
  assert.match(dashboardControlClassName, /\bmin-h-11\b/);
  assert.match(dashboardTextareaClassName, /\bmin-h-24\b/);
});

test("booking forms render server action errors", () => {
  const customerForm = readFileSync("app/dashboard/bookings/[id]/CompletionForm.tsx", "utf8");
  const salesForm = readFileSync("app/sales/bookings/new/form.tsx", "utf8");

  assert.match(customerForm, /useActionState\(completeBookingAction\.bind\(null, booking\.id\), initialState\)/);
  assert.match(customerForm, /state\.errors\.length > 0/);
  assert.match(customerForm, /role="alert"/);
  assert.match(salesForm, /useActionState\(createSalesBookingAction, initialState\)/);
  assert.match(salesForm, /state\.errors\.length > 0/);
  assert.match(salesForm, /role="alert"/);
});
