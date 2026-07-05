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
