import Link from "next/link";
import { Search } from "lucide-react";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { Initial } from "@/components/admin/admin-table-toolbar";
import { StatusBadge } from "@/components/admin/status-badge";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDateTime, listApplications } from "@/lib/admin-applications";
import { listMessages, sourceLabel } from "@/lib/admin-messages";

export const metadata = { title: "Search" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Search across applicants and client messages (from the top bar). */
export default async function AdminSearchPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";

  const [applications, messages] = query
    ? await Promise.all([listApplications({ query }), listMessages({ query })])
    : [[], []];

  return (
    <>
      <AdminPageHeader title="Search" description={query ? `Results for “${query}”` : "Search applicants and client messages."} />

      <form action="/admin/search" className="relative mb-6 max-w-2xl">
        <label htmlFor="search-page-input" className="sr-only">
          Search
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          id="search-page-input"
          name="q"
          type="search"
          defaultValue={query}
          autoFocus={!query}
          placeholder="Name, email, GitHub, phone, company or message text"
          className="h-12 w-full rounded-lg border border-input bg-card pr-4 pl-12 outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
        />
      </form>

      {query ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <ResultList
            title={`Applicants (${applications.length})`}
            items={applications.map((item) => ({
              id: item.id,
              href: `/admin/applications/${item.id}`,
              name: item.name,
              detail: `${item.email} · ${item.area} · ${formatDateTime(item.created_at)}`,
              status: item.status,
            }))}
          />
          <ResultList
            title={`Client messages (${messages.length})`}
            items={messages.map((item) => ({
              id: item.id,
              href: `/admin/messages/${item.id}`,
              name: item.name,
              detail: `${sourceLabel(item.source)} · ${item.subject || item.message.slice(0, 60)} · ${formatDateTime(item.created_at)}`,
              status: item.status,
            }))}
          />
        </div>
      ) : null}
    </>
  );
}

function ResultList({
  title,
  items,
}: {
  title: string;
  items: { id: string; href: string; name: string; detail: string; status: string }[];
}) {
  return (
    <AdminCard className="p-5">
      <h2 className="font-brand text-lg font-medium">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nothing found.</p>
      ) : (
        <ul role="list" className="mt-2 divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={item.href} className="flex items-center gap-3 py-3 hover:bg-secondary/50">
                <Initial name={item.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{item.detail}</span>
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
