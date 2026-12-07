import Link from "next/link";
import { AdminCard } from "@/components/admin/admin-page-header";
import { AdminTableToolbar, Initial } from "@/components/admin/admin-table-toolbar";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDateTime } from "@/lib/admin-applications";
import {
  countMessagesByStatus,
  listMessages,
  messageStatuses,
  sourceLabel,
} from "@/lib/admin-messages";
import { cn } from "@/lib/utils";

type MessagesListProps = {
  /** Page the filters and search submit to, e.g. "/admin/messages/source/chat". */
  basePath: string;
  /** One source, or "" for every source. */
  source: string;
  query: string;
  status: string;
};

/** The messages card: status filters, search, CSV and the list itself. */
export async function MessagesList({ basePath, source, query, status }: MessagesListProps) {
  const [messages, counts] = await Promise.all([
    listMessages({ query, status, source }),
    countMessagesByStatus(source),
  ]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <AdminCard>
      <AdminTableToolbar
        basePath={basePath}
        query={query}
        status={status}
        totalLabel={`Messages (${total})`}
        csvHref={source ? `/admin/export/messages?source=${source}` : "/admin/export/messages"}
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
                    <p
                      className={cn(
                        "mt-1 line-clamp-1 text-sm",
                        unread ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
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
  );
}
