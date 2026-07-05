import Link from "next/link";
import { DataCard } from "../../components/dashboard/DataCard";
import { StatCard } from "../../components/dashboard/StatCard";
import { requireRole } from "../../lib/auth/current-user";

export default async function AdminPage() {
  await requireRole("admin");

  return (
    <section className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/bookings" className="block focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#024ad8]">
          <StatCard label="Booking" value="Kelola" helper="Lihat semua booking dan penugasan sales" />
        </Link>
        <Link href="/admin/users" className="block focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#024ad8]">
          <StatCard label="User" value="Kelola" helper="Atur role customer, sales, dan admin" />
        </Link>
      </div>
      <DataCard title="Akses Admin">
        <p className="text-sm text-[#62635d]">Pilih area pengelolaan dari kartu di atas.</p>
      </DataCard>
    </section>
  );
}
