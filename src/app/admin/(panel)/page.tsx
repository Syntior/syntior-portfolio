import Link from "next/link";
import { ArrowRight, CalendarClock, CircleCheck, Inbox, UserPlus, Users } from "lucide-react";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { ActivityChart } from "@/components/admin/activity-chart";
import { StatusBadge } from "@/components/admin/status-badge";
import { StorageMeter } from "@/components/admin/storage-meter";
import { requireAdmin } from "@/lib/admin-auth";
import { countByStatus, formatDateTime, listApplications } from "@/lib/admin-applications";
import { countMessagesByStatus, listMessages, sourceLabel } from "@/lib/admin-messages";
import { dailyActivity, storageUsage } from "@/lib/admin-stats";

export const metadata = { title: "Home" };

/** Admin home: headline numbers, recent activity, and database health. */
export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const [applicationCounts, messageCounts, activity, storage, recentApplications, recentMessages] =
    await Promise.all([
      countByStatus(),
      countMessagesByStatus(),
      dailyActivity(14),
      storageUsage(),
      listApplications({}),
      listMessages({}),
    ]);

  const totalApplications = Object.values(applicationCounts).reduce((a, b) => a + b, 0);
  const stats = [
    { label: "Total applications", value: totalApplications, icon: Users, href: "/admin/applications" },
    { label: "New applications", value: applicationCounts.new ?? 0, icon: UserPlus, href: "/admin/applications?status=new" },
    {
      label: "Interviews scheduled",
      value: applicationCounts.interview_scheduled ?? 0,
      icon: CalendarClock,
      href: "/admin/applications?status=interview_scheduled",
    },
    { label: "Accepted", value: applicationCounts.accepted ?? 0, icon: CircleCheck, href: "/admin/applications?status=accepted" },
    { label: "Unread messages", value: messageCounts.new ?? 0, icon: Inbox, href: "/admin/messages?status=new" },
  ];

  return (
    <>
      <AdminPageHeader
        title={`Welcome, ${admin.name.split(" ")[0]}`}
        description="Community applications and client messages at a glance."
      />

      {/* KPI row */}
      <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link
              href={stat.href}
              className="flex h-full flex-col rounded-xl bg-card p-5 ring-1 ring-border transition-shadow hover:shadow-md hover:ring-primary/40"
            >
              <span className="flex items-center justify-between text-sm text-muted-foreground">
                {stat.label}
                <stat.icon aria-hidden="true" className="size-4" />
              </span>
              <span className="mt-2 font-brand text-3xl font-semibold tabular-nums">{stat.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <AdminCard aria-labelledby="activity-heading" className="p-5 sm:p-6">
          <h2 id="activity-heading" className="font-brand text-lg font-medium">
            Last 14 days
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">New applications and client messages per day.</p>
          <ActivityChart data={activity} />
        </AdminCard>

        <AdminCard aria-labelledby="storage-heading" className="flex flex-col p-5 sm:p-6">
          <h2 id="storage-heading" className="font-brand text-lg font-medium">
            Database storage
          </h2>
          <p className="mb-5 text-sm text-muted-foreground">Neon free plan.</p>
          {storage ? <StorageMeter bytes={storage.databaseBytes} /> : <p>The database is not connected.</p>}
          <Link
            href="/admin/database"
            className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-primary hover:underline"
          >
            Storage details, backups and clean-up
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </AdminCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <RecentList
          title="Recent applications"
          href="/admin/applications"
          empty="No applications yet."
          items={recentApplications.slice(0, 5).map((item) => ({
            id: item.id,
            href: `/admin/applications/${item.id}`,
            title: item.name,
            subtitle: `${item.area} · ${formatDateTime(item.created_at)}`,
            status: item.status,
          }))}
        />
        <RecentList
          title="Recent client messages"
          href="/admin/messages"
          empty="No messages yet."
          items={recentMessages.slice(0, 5).map((item) => ({
            id: item.id,
            href: `/admin/messages/${item.id}`,
            title: item.name,
            subtitle: `${sourceLabel(item.source)} · ${formatDateTime(item.created_at)}`,
            status: item.status,
          }))}
        />
      </div>
    </>
  );
}

function RecentList({
  title,
  href,
  empty,
  items,
}: {
  title: string;
  href: string;
  empty: string;
  items: { id: string; href: string; title: string; subtitle: string; status: string }[];
}) {
  return (
    <AdminCard className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-brand text-lg font-medium">{title}</h2>
        <Link href={href} className="text-sm font-medium text-primary hover:underline">
          View all
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul role="list" className="mt-3 divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={item.href} className="flex items-center gap-3 py-3 hover:bg-secondary/50">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary"
                >
                  {item.title.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.title}</span>
                  <span className="block truncate text-sm text-muted-foreground">{item.subtitle}</span>
                </span>
                <StatusBadge status={item.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
