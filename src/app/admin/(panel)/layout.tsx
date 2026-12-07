import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/admin-auth";
import { countByStatus } from "@/lib/admin-applications";
import { countNewMessagesBySource, messageSources } from "@/lib/admin-messages";

/**
 * Every page inside the admin panel: signed-in team members only. Pages also
 * call requireAdmin() themselves, so a page is never served without the check.
 */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [applications, newBySource] = await Promise.all([
    countByStatus(),
    countNewMessagesBySource(),
  ]);
  const newMessages = Object.values(newBySource).reduce((sum, count) => sum + count, 0);

  return (
    <AdminShell
      admin={{ name: admin.name, email: admin.email }}
      newApplications={applications.new ?? 0}
      newMessages={newMessages}
      messageSources={messageSources.map((item) => ({
        value: item.value,
        label: item.label,
        newCount: newBySource[item.value] ?? 0,
      }))}
    >
      {children}
    </AdminShell>
  );
}
