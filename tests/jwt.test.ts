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
