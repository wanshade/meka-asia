import { AppShell } from "../../components/dashboard/AppShell";
import { requireUser } from "../../lib/auth/current-user";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <AppShell user={user} title="Dashboard">
      {children}
    </AppShell>
  );
}
