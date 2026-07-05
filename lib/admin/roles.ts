import type { AppRole } from "../auth/current-user";

const roles = ["customer", "sales", "admin"] as const;

export function isAppRole(value: string): value is AppRole {
  return roles.includes(value as AppRole);
}
