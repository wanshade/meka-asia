import type { ReactNode } from "react";
import { AppShell } from "../../components/dashboard/AppShell";
import { requireRole } from "../../lib/auth/current-user";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("admin");

  return (
    <AppShell user={user} title="Admin Dashboard">
      {children}
    </AppShell>
  );
}
