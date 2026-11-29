import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/admin-auth";
import { countByStatus } from "@/lib/admin-applications";
import { countMessagesByStatus } from "@/lib/admin-messages";

/**
 * Every page inside the admin panel: signed-in team members only. Pages also
 * call requireAdmin() themselves, so a page is never served without the check.
 */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [applications, messages] = await Promise.all([countByStatus(), countMessagesByStatus()]);

  return (
    <AdminShell
      admin={{ name: admin.name, email: admin.email }}
      newApplications={applications.new ?? 0}
      newMessages={messages.new ?? 0}
    >
      {children}
    </AdminShell>
  );
}
