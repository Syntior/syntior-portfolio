import "server-only";
import { sql } from "@/lib/db";

export const applicationStatuses = [
  { value: "new", label: "New" },
  { value: "interview_scheduled", label: "Interview scheduled" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number]["value"];

export function statusLabel(status: string) {
  return applicationStatuses.find((item) => item.value === status)?.label ?? status;
}

export function isStatus(value: string): value is ApplicationStatus {
  return applicationStatuses.some((item) => item.value === value);
}

export type Application = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  github: string;
  area: string;
  skills: string[];
  ai_tools: string[];
  motivation: string;
  status: ApplicationStatus;
  interview_at: string | null;
  interview_email_sent_at: string | null;
  interview_email_sent_by: string | null;
  notes: string;
  updated_at: string;
};

/* Times: the team works in Pakistan time (UTC+5, no daylight saving). */
const TIME_ZONE = "Asia/Karachi";
const OFFSET = "+05:00";

export function formatDateTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

/** A stored time as the "YYYY-MM-DDTHH:mm" a datetime-local input expects. */
export function toLocalInput(value: string | null) {
  if (!value) return "";
  const shifted = new Date(new Date(value).getTime() + 5 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 16);
}

/** A datetime-local value (Pakistan time) as a Date, or null if empty/invalid. */
export function fromLocalInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00${OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);

export async function listApplications({
  query = "",
  status = "",
}: {
  query?: string;
  status?: string;
}): Promise<Application[]> {
  if (!sql) return [];
  const search = query.trim() ? `%${query.trim()}%` : null;
  const statusFilter = isStatus(status) ? status : null;

  const rows = await sql`
    select * from applications
    where (${statusFilter}::text is null or status = ${statusFilter})
      and (
        ${search}::text is null
        or name ilike ${search} or email ilike ${search}
        or github ilike ${search} or phone ilike ${search} or area ilike ${search}
      )
    order by created_at desc
    limit 500
  `;
  return rows as Application[];
}

export async function countByStatus(): Promise<Record<string, number>> {
  if (!sql) return {};
  const rows = await sql`select status, count(*)::int as count from applications group by status`;
  return Object.fromEntries(rows.map((row) => [row.status as string, row.count as number]));
}

export async function getApplication(id: string): Promise<Application | null> {
  if (!sql || !isUuid(id)) return null;
  const rows = await sql`select * from applications where id = ${id} limit 1`;
  return (rows[0] as Application | undefined) ?? null;
}

/** "Thursday, 17 December 2026 at 7:30 PM" in Pakistan time (for emails). */
export function formatInterviewWhen(value: string | Date) {
  const date = new Date(value);
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  return `${day} at ${time}`;
}
