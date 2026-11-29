import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata = { title: "Account" };

/** A team member's own account: change password. */
export default async function AdminAccountPage() {
  const admin = await requireAdmin();

  return (
    <>
      <AdminPageHeader title="Your account" description={`${admin.name} · ${admin.email}`} />

      <AdminCard aria-labelledby="password-heading" className="max-w-md p-6 sm:p-8">
        <h2 id="password-heading" className="font-brand text-xl font-medium tracking-tight">
          Change password
        </h2>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          Changing it signs you out on every other device.
        </p>
        <ChangePasswordForm />
      </AdminCard>
    </>
  );
}
