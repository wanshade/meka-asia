import assert from "node:assert/strict";
import test from "node:test";
import { adminInputFromEnv } from "../scripts/create-admin";

test("adminInputFromEnv trims and lowercases admin email", () => {
  assert.deepEqual(
    adminInputFromEnv({
      DATABASE_URL: "postgres://postgres:postgres@localhost:5432/meka",
      ADMIN_NAME: "Admin",
      ADMIN_EMAIL: " ADMIN@Example.COM ",
      ADMIN_PASSWORD: "password123",
    }),
    {
      connectionString: "postgres://postgres:postgres@localhost:5432/meka",
      name: "Admin",
      email: "admin@example.com",
      password: "password123",
    },
  );
});

test("adminInputFromEnv rejects missing connection details or weak password", () => {
  assert.throws(
    () => adminInputFromEnv({ ADMIN_NAME: "Admin", ADMIN_EMAIL: "admin@example.com", ADMIN_PASSWORD: "password123" }),
    /DATABASE_URL is required\./,
  );

  assert.throws(
    () =>
      adminInputFromEnv({
        DATABASE_URL: "postgres://postgres:postgres@localhost:5432/meka",
        ADMIN_NAME: "Admin",
        ADMIN_EMAIL: "admin@example.com",
        ADMIN_PASSWORD: "short",
      }),
    /ADMIN_PASSWORD must be at least 8 characters\./,
  );
});
