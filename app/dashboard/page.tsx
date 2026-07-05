import { redirect } from "next/navigation";
import { requireUser } from "../../lib/auth/current-user";

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "admin") redirect("/admin");
  if (user.role === "sales") redirect("/sales/bookings");
  redirect("/dashboard/bookings");
}
