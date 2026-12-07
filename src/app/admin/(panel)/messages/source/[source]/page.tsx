import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MessagesList } from "@/components/admin/messages-list";
import { requireAdmin } from "@/lib/admin-auth";
import { isSource, messageSources } from "@/lib/admin-messages";

type Props = {
  params: Promise<{ source: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { source } = await params;
  return { title: messageSources.find((item) => item.value === source)?.label ?? "Messages" };
}

/** Client messages from one source: contact form, technology pages, chat and so on. */
export default async function AdminMessageSourcePage({ params, searchParams }: Props) {
  await requireAdmin();
  const { source } = await params;
  if (!isSource(source)) notFound();
  const details = messageSources.find((item) => item.value === source)!;

  const search = await searchParams;
  const query = typeof search.q === "string" ? search.q : "";
  const status = typeof search.status === "string" ? search.status : "";

  return (
    <>
      <AdminPageHeader title={details.label} description={details.description} />
      <MessagesList
        basePath={`/admin/messages/source/${source}`}
        source={source}
        query={query}
        status={status}
      />
    </>
  );
}
