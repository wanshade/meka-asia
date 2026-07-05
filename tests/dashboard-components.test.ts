import assert from "node:assert/strict";
import test from "node:test";
import { getDashboardNav } from "../components/dashboard/navigation";
import { bookingStatusLabels, bookingStatusStyles } from "../components/dashboard/StatusBadge";

test("getDashboardNav returns role-specific nav", () => {
  assert.deepEqual(getDashboardNav("customer").map((item) => item.href), ["/dashboard", "/dashboard/bookings"]);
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
