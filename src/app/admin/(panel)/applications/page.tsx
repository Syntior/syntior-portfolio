import Link from "next/link";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTableToolbar, Initial } from "@/components/admin/admin-table-toolbar";
import { StatusBadge } from "@/components/admin/status-badge";
import { requireAdmin } from "@/lib/admin-auth";
import {
  applicationStatuses,
  countByStatus,
  formatDateTime,
  listApplications,
} from "@/lib/admin-applications";

export const metadata = { title: "Applications" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Every community application, newest first, with search and a status filter. */
export default async function AdminApplicationsPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";

  const [applications, counts] = await Promise.all([listApplications({ query, status }), countByStatus()]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <>
      <AdminPageHeader
        title="Community applications"
        description="Students and developers who applied to join Syntior Community."
      />

      <AdminCard>
        <AdminTableToolbar
          basePath="/admin/applications"
          query={query}
          status={status}
          totalLabel={`Applications (${total})`}
          csvHref="/admin/export/applications"
          searchPlaceholder="Search name, email, GitHub, phone…"
          statuses={[
            { value: "", label: "All", count: total },
            ...applicationStatuses.map((item) => ({ ...item, count: counts[item.value] ?? 0 })),
          ]}
        />

        {applications.length === 0 ? (
          <p className="p-10 text-center text-muted-foreground">
            {total === 0
              ? "No applications yet. They appear here as soon as someone applies."
              : "No applications match this search or filter."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="px-5 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Area</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Applied</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Interview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {applications.map((application) => (
                  <tr key={application.id} className="hover:bg-secondary/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Initial name={application.name} />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/applications/${application.id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {application.name}
                          </Link>
                          <p className="truncate text-muted-foreground">{application.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">{application.area}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={application.status} />
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDateTime(application.created_at)}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">
                      {application.interview_at ? formatDateTime(application.interview_at) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </>
  );
}
