"use server";

import { revalidatePath } from "next/cache";
import { updateUserRole } from "../../../lib/admin/repository";
import { isAppRole } from "../../../lib/admin/roles";
import { requireRole } from "../../../lib/auth/current-user";

export async function updateUserRoleAction(formData: FormData) {
  await requireRole("admin");

  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!userId || !isAppRole(role)) return;

  await updateUserRole(userId, role);
  revalidatePath("/admin/users");
}
