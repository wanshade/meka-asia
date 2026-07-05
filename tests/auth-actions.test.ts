import assert from "node:assert/strict";
import test from "node:test";
import { registrationInputFromForm } from "../app/(auth)/actions";

test("registrationInputFromForm always returns customer role", () => {
  const form = new FormData();
  form.set("name", "Budi");
  form.set("email", "BUDI@example.com");
  form.set("password", "password123");
  form.set("phone", "081234567890");
  form.set("role", "admin");

  assert.deepEqual(registrationInputFromForm(form), {
    name: "Budi",
    email: "budi@example.com",
    password: "password123",
    phone: "081234567890",
    role: "customer",
  });
});
