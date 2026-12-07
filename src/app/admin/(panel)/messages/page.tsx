import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MessagesList } from "@/components/admin/messages-list";
import { requireAdmin } from "@/lib/admin-auth";
import { isSource } from "@/lib/admin-messages";

export const metadata = { title: "Messages" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Every client message, from all sources. Each source also has its own page. */
export default async function AdminMessagesPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";
  const source = typeof params.source === "string" ? params.source : "";

  // Old links (?source=chat) go to the source's own page.
  if (isSource(source)) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (status) next.set("status", status);
    const qs = next.toString();
    redirect(`/admin/messages/source/${source}${qs ? `?${qs}` : ""}`);
  }

  return (
    <>
      <AdminPageHeader
        title="All messages"
        description="Everything clients send, from every form and the chat. Pick a source in the sidebar to see only those."
      />
      <MessagesList basePath="/admin/messages" source="" query={query} status={status} />
    </>
  );
}
