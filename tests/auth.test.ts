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
