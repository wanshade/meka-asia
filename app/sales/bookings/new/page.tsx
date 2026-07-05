import { DataCard } from "../../../../components/dashboard/DataCard";
import { requireRole } from "../../../../lib/auth/current-user";
import { listActiveProjects } from "../../../../lib/bookings/repository";
import { SalesBookingForm } from "./form";

export default async function NewSalesBookingPage() {
  await requireRole("sales");
  const projects = (await listActiveProjects()).map(({ id, name }) => ({ id, name }));

  return (
    <section className="max-w-2xl">
      <DataCard title="Buat Booking Customer">
        <SalesBookingForm projects={projects} />
      </DataCard>
    </section>
  );
}
