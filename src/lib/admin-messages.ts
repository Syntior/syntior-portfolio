import "server-only";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/admin-applications";

export const messageStatuses = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
] as const;

/** Where client messages come from. Each one has its own page in the sidebar. */
export const messageSources = [
  {
    value: "contact",
    label: "Contact form",
    description: "Messages sent from the Contact page.",
  },
  {
    value: "technology",
    label: "Technology pages",
    description: "“Get expert help” forms on the technology pages. The subject names the technology.",
  },
  {
    value: "service",
    label: "Service pages",
    description: "“Get expert help” forms on the service pages. The subject names the service.",
  },
  { value: "chat", label: "Chat", description: "Messages left in the website chat." },
  {
    value: "consultation",
    label: "Consultation",
    description: "Requests from the consultation form, with any files the client attached.",
  },
] as const;

export type MessageStatus = (typeof messageStatuses)[number]["value"];
export type MessageSourceValue = (typeof messageSources)[number]["value"];

export const isMessageStatus = (value: string): value is MessageStatus =>
  messageStatuses.some((item) => item.value === value);
export const isSource = (value: string): value is MessageSourceValue =>
  messageSources.some((item) => item.value === value);

export function sourceLabel(source: string) {
  return messageSources.find((item) => item.value === source)?.label ?? source;
}

export type Message = {
  id: string;
  created_at: string;
  source: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  message: string;
  contact_method: string;
  nda: boolean;
  attachments: string[];
  status: MessageStatus;
  notes: string;
  updated_at: string;
};

export async function listMessages({
  query = "",
  status = "",
  source = "",
}: {
  query?: string;
  status?: string;
  source?: string;
}): Promise<Message[]> {
  if (!sql) return [];
  const search = query.trim() ? `%${query.trim()}%` : null;
  const statusFilter = isMessageStatus(status) ? status : null;
  const sourceFilter = isSource(source) ? source : null;

  const rows = await sql`
    select * from messages
    where (${statusFilter}::text is null or status = ${statusFilter})
      and (${sourceFilter}::text is null or source = ${sourceFilter})
      and (
        ${search}::text is null
        or name ilike ${search} or email ilike ${search} or company ilike ${search}
        or subject ilike ${search} or message ilike ${search} or phone ilike ${search}
      )
    order by created_at desc
    limit 500
  `;
  return rows as Message[];
}

/** Messages per status, for every source or just one. */
export async function countMessagesByStatus(source = ""): Promise<Record<string, number>> {
  if (!sql) return {};
  const sourceFilter = isSource(source) ? source : null;
  const rows = await sql`
    select status, count(*)::int as count from messages
    where (${sourceFilter}::text is null or source = ${sourceFilter})
    group by status
  `;
  return Object.fromEntries(rows.map((row) => [row.status as string, row.count as number]));
}

/** Unread ("new") messages per source, for the sidebar badges. */
export async function countNewMessagesBySource(): Promise<Record<string, number>> {
  if (!sql) return {};
  const rows = await sql`
    select source, count(*)::int as count from messages where status = 'new' group by source
  `;
  return Object.fromEntries(rows.map((row) => [row.source as string, row.count as number]));
}

export async function getMessage(id: string): Promise<Message | null> {
  if (!sql || !isUuid(id)) return null;
  const rows = await sql`select * from messages where id = ${id} limit 1`;
  return (rows[0] as Message | undefined) ?? null;
}

export type MessageFile = {
  id: string;
  message_id: string;
  original_name: string;
  bytes: number;
  public_id: string;
  resource_type: string;
  format: string;
};

/** Files a message has on Cloudinary (references only). */
export async function listMessageFiles(messageId: string): Promise<MessageFile[]> {
  if (!sql || !isUuid(messageId)) return [];
  const rows = await sql`select * from message_files where message_id = ${messageId} order by created_at`;
  return rows as MessageFile[];
}

export async function getMessageFile(id: string): Promise<MessageFile | null> {
  if (!sql || !isUuid(id)) return null;
  const rows = await sql`select * from message_files where id = ${id} limit 1`;
  return (rows[0] as MessageFile | undefined) ?? null;
}

/** Totals for the Database page. */
export async function fileTotals(): Promise<{ files: number; bytes: number }> {
  if (!sql) return { files: 0, bytes: 0 };
  const [row] = await sql`select count(*)::int as files, coalesce(sum(bytes), 0)::bigint as bytes from message_files`;
  return { files: row.files as number, bytes: Number(row.bytes) };
}

export type StoredClientFile = MessageFile & { created_at: string; sender: string };

/** The newest client files across all messages, with who sent them. */
export async function listAllFiles(limit = 100): Promise<StoredClientFile[]> {
  if (!sql) return [];
  const rows = await sql`
    select f.*, m.name as sender from message_files f
    join messages m on m.id = f.message_id
    order by f.created_at desc
    limit ${limit}
  `;
  return rows as StoredClientFile[];
}
