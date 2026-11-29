import "server-only";
import { sql } from "@/lib/db";

/** Neon Free plan storage per project. Change if the plan changes. */
export const STORAGE_LIMIT_BYTES = 1024 * 1024 * 1024;

/** Meter thresholds (share of the limit). */
export const STORAGE_WARNING = 0.7;
export const STORAGE_CRITICAL = 0.9;

export type DayCount = { day: string; applications: number; messages: number };

/** Applications and messages per day for the last `days` days (Pakistan time). */
export async function dailyActivity(days = 14): Promise<DayCount[]> {
  if (!sql) return [];
  const rows = await sql`
    with days as (
      select generate_series(
        (now() at time zone 'Asia/Karachi')::date - (${days}::int - 1),
        (now() at time zone 'Asia/Karachi')::date,
        interval '1 day'
      )::date as day
    )
    select
      to_char(d.day, 'YYYY-MM-DD') as day,
      (select count(*)::int from applications a
        where (a.created_at at time zone 'Asia/Karachi')::date = d.day) as applications,
      (select count(*)::int from messages m
        where (m.created_at at time zone 'Asia/Karachi')::date = d.day) as messages
    from days d
    order by d.day
  `;
  return rows as DayCount[];
}

export type TableUsage = { table: string; rows: number; bytes: number };
export type StorageUsage = { databaseBytes: number; tables: TableUsage[] };

/**
 * How much space the data takes. This is the database's own size; Neon's
 * dashboard may show a little more, because it also counts recent history
 * kept for point-in-time restore.
 */
export async function storageUsage(): Promise<StorageUsage | null> {
  if (!sql) return null;
  const [{ bytes }] = await sql`select pg_database_size(current_database())::bigint as bytes`;
  const tables = await sql`
    select c.relname as table,
           c.reltuples::bigint as estimate,
           pg_total_relation_size(c.oid)::bigint as bytes
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
    order by pg_total_relation_size(c.oid) desc
  `;
  // Exact counts for our few small tables (reltuples is only an estimate).
  const counts = await sql`
    select 'applications' as t, count(*)::int as n from applications
    union all select 'messages', count(*)::int from messages
    union all select 'admins', count(*)::int from admins
    union all select 'admin_sessions', count(*)::int from admin_sessions
    union all select 'message_files', count(*)::int from message_files
  `;
  const exact = Object.fromEntries(counts.map((row) => [row.t as string, row.n as number]));

  return {
    databaseBytes: Number(bytes),
    tables: tables.map((row) => ({
      table: row.table as string,
      rows: exact[row.table as string] ?? Math.max(0, Number(row.estimate)),
      bytes: Number(row.bytes),
    })),
  };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
