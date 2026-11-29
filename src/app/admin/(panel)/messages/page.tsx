import Link from "next/link";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTableToolbar, Initial } from "@/components/admin/admin-table-toolbar";
import { StatusBadge } from "@/components/admin/status-badge";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDateTime } from "@/lib/admin-applications";
import {
  countMessagesByStatus,
  listMessages,
  messageSources,
  messageStatuses,
  sourceLabel,
} from "@/lib/admin-messages";
import { cn } from "@/lib/utils";

export const metadata = { title: "Messages" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Client messages from the contact form, chat and consultation form. */
export default async function AdminMessagesPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";
  const source = typeof params.source === "string" ? params.source : "";

  const [messages, counts] = await Promise.all([
    listMessages({ query, status, source }),
    countMessagesByStatus(),
  ]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  const sourceHref = (value: string) => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (status) next.set("status", status);
    if (value) next.set("source", value);
    const qs = next.toString();
    return qs ? `/admin/messages?${qs}` : "/admin/messages";
  };

  return (
    <>
      <AdminPageHeader
        title="Client messages"
        description="Everything clients send through the contact form, the chat and the consultation form."
      />

      {/* Source tabs */}
      <nav aria-label="Filter by source" className="mb-4 flex flex-wrap gap-1 border-b border-border">
        {[{ value: "", label: "All sources" }, ...messageSources].map((item) => {
          const active = source === item.value;
          return (
            <Link
              key={item.label}
              href={sourceHref(item.value)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <AdminCard>
        <AdminTableToolbar
          basePath="/admin/messages"
          query={query}
          status={status}
          keep={{ source }}
          totalLabel={`Messages (${total})`}
          csvHref="/admin/export/messages"
          searchPlaceholder="Search name, email, company, text…"
          statuses={[
            { value: "", label: "All", count: total },
            ...messageStatuses.map((item) => ({ ...item, count: counts[item.value] ?? 0 })),
          ]}
        />

        {messages.length === 0 ? (
          <p className="p-10 text-center text-muted-foreground">
            {total === 0
              ? "No messages yet. They appear here as soon as a client gets in touch."
              : "No messages match this search or filter."}
          </p>
        ) : (
          <ul role="list" className="divide-y divide-border">
            {messages.map((message) => {
              const unread = message.status === "new";
              return (
                <li key={message.id}>
                  <Link
                    href={`/admin/messages/${message.id}`}
                    className="flex items-start gap-3 px-5 py-4 hover:bg-secondary/50"
                  >
                    <Initial name={message.name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className={cn("truncate", unread ? "font-semibold" : "font-medium")}>
                          {message.name}
                        </span>
                        <span className="text-sm text-muted-foreground">{message.email}</span>
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                          {sourceLabel(message.source)}
                        </span>
                      </div>
                      <p className={cn("mt-1 line-clamp-1 text-sm", unread ? "text-foreground" : "text-muted-foreground")}>
                        {message.subject ? <span className="font-medium">{message.subject} — </span> : null}
                        {message.message}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="text-xs whitespace-nowrap text-muted-foreground">
                        {formatDateTime(message.created_at)}
                      </span>
                      <StatusBadge status={message.status} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </AdminCard>
    </>
  );
}
