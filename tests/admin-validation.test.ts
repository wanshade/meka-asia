import assert from "node:assert/strict";
import test from "node:test";
import { isAppRole } from "../lib/admin/roles";

test("isAppRole accepts only fixed roles", () => {
  assert.equal(isAppRole("customer"), true);
  assert.equal(isAppRole("sales"), true);
  assert.equal(isAppRole("admin"), true);
  assert.equal(isAppRole("owner"), false);
});
