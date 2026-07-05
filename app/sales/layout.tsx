import { AppShell } from "../../components/dashboard/AppShell";
import { requireRole } from "../../lib/auth/current-user";

export default async function SalesLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("sales", "admin");
  return (
    <AppShell user={user} title="Sales Dashboard">
      {children}
    </AppShell>
  );
}
