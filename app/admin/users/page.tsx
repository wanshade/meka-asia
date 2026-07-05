import { DataCard } from "../../../components/dashboard/DataCard";
import { EmptyState } from "../../../components/dashboard/EmptyState";
import { FormField } from "../../../components/dashboard/FormField";
import { SubmitButton } from "../../../components/dashboard/SubmitButton";
import { dashboardControlClassName } from "../../../components/dashboard/formControls";
import { listUsers } from "../../../lib/admin/repository";
import { requireRole } from "../../../lib/auth/current-user";
import { updateUserRoleAction } from "./actions";

const roles = ["customer", "sales", "admin"];

export default async function AdminUsersPage() {
  await requireRole("admin");
  const users = await listUsers();

  return (
    <DataCard title="Kelola User">
      {users.length > 0 ? (
        <div className="divide-y divide-[#dedfd8]">
          {users.map((user) => (
            <form
              key={user.id}
              action={updateUserRoleAction}
              className="grid gap-3 py-5 first:pt-0 last:pb-0 md:grid-cols-[1fr_180px_120px] md:items-end"
            >
              <input type="hidden" name="userId" value={user.id} />
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-[#62635d]">{user.email}</p>
              </div>
              <FormField label="Role">
                <select name="role" defaultValue={user.role} className={dashboardControlClassName}>
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </FormField>
              <SubmitButton>Simpan</SubmitButton>
            </form>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada user" body="User terdaftar akan muncul di sini." />
      )}
    </DataCard>
  );
}
