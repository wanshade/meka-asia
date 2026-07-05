"use client";

import { useActionState } from "react";
import { FormField } from "../../../../components/dashboard/FormField";
import { SubmitButton } from "../../../../components/dashboard/SubmitButton";
import { dashboardControlClassName, dashboardTextareaClassName } from "../../../../components/dashboard/formControls";
import { createSalesBookingAction, type SalesBookingActionState } from "../actions";

const initialState: SalesBookingActionState = { errors: [] };

type ProjectOption = {
  id: string;
  name: string;
};

export function SalesBookingForm({ projects }: { projects: ProjectOption[] }) {
  const [state, formAction, pending] = useActionState(createSalesBookingAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.errors.length > 0 ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          <p>Booking belum bisa dibuat:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {state.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <FormField label="Email Customer">
        <input name="customerEmail" type="email" required className={dashboardControlClassName} />
      </FormField>
      <FormField label="Project">
        <select name="projectId" required className={dashboardControlClassName}>
          <option value="">Pilih project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>{project.name}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Catatan Awal" helper="Opsional">
        <textarea name="note" className={dashboardTextareaClassName} />
      </FormField>
      <SubmitButton disabled={pending}>{pending ? "Membuat..." : "Buat Booking"}</SubmitButton>
    </form>
  );
}
