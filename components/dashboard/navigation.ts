import type { AppRole } from "../../lib/auth/current-user";

export type DashboardNavItem = {
  label: string;
  href: string;
};

export function getDashboardNav(role: AppRole): DashboardNavItem[] {
  if (role === "admin") {
    return [
      { label: "Overview", href: "/admin" },
      { label: "Semua Booking", href: "/admin/bookings" },
      { label: "User", href: "/admin/users" },
    ];
  }

  if (role === "sales") {
    return [{ label: "Booking Customer", href: "/sales/bookings" }];
  }

  return [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Booking Saya", href: "/dashboard/bookings" },
  ];
}
