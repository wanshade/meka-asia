
import {
  normalizeEmail,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from "../../lib/auth/validation";

export type AuthActionState = { error: string | null };

export function registrationInputFromForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    email: normalizeEmail(String(formData.get("email") ?? "")),
    password: String(formData.get("password") ?? ""),
    phone: String(formData.get("phone") ?? "").trim(),
    role: "customer" as const,
  };
}

export async function registerAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  "use server";
  const input = registrationInputFromForm(formData);
  const error =
    validateName(input.name) ??
    validateEmail(input.email) ??
    validatePassword(input.password) ??
    validatePhone(input.phone);
  if (error) return { error };

  const [{ eq }, { redirect }, { db }, { users }, { hashPassword }, { createSession }] = await Promise.all([
    import("drizzle-orm"),
    import("next/navigation"),
    import("../../db"),
    import("../../db/schema"),
    import("../../lib/auth/password"),
    import("../../lib/auth/session"),
  ]);

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existing) return { error: "Email sudah terdaftar." };

  const [user] = await db
    .insert(users)
    .values({
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      phone: input.phone,
      role: "customer",
    })
    .returning({ id: users.id, name: users.name, email: users.email, role: users.role });

  await createSession(user);
  return redirect("/dashboard");
}


export async function loginAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  "use server";
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const [{ eq }, { redirect }, { db }, { users }, { verifyPassword }, { createSession }] = await Promise.all([
    import("drizzle-orm"),
    import("next/navigation"),
    import("../../db"),
    import("../../db/schema"),
    import("../../lib/auth/password"),
    import("../../lib/auth/session"),
  ]);

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Email atau password salah." };
  }

  await createSession(user);
  return redirect("/dashboard");
}

