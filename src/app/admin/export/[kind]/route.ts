import { getAdmin } from "@/lib/admin-auth";
import { sql } from "@/lib/db";
import { isSource } from "@/lib/admin-messages";

/*
 * CSV backups for the admin panel: /admin/export/applications and
 * /admin/export/messages. Signed-in team members only.
 */

const EXPORTS = {
  applications: {
    columns: [
      "created_at", "name", "email", "phone", "github", "area", "skills", "ai_tools",
      "motivation", "status", "interview_at", "notes", "updated_at",
    ],
  },
  messages: {
    columns: [
      "created_at", "source", "name", "email", "phone", "company", "subject", "message",
      "contact_method", "nda", "attachments", "status", "notes", "updated_at",
    ],
  },
} as const;

/** One CSV cell. Lists join with "; ". Formula-like text is defused for spreadsheets. */
function cell(value: unknown): string {
  let text =
    value == null ? "" : Array.isArray(value) ? value.join("; ") : value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET(request: Request, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await getAdmin())) return new Response("Not signed in.", { status: 401 });
  if (!sql) return new Response("The database is not connected.", { status: 503 });

  const { kind } = await params;
  if (kind !== "applications" && kind !== "messages") return new Response("Not found.", { status: 404 });

  // /admin/export/messages?source=chat exports one source only.
  const sourceParam = new URL(request.url).searchParams.get("source") ?? "";
  const source = kind === "messages" && isSource(sourceParam) ? sourceParam : null;

  const rows =
    kind === "applications"
      ? await sql`select * from applications order by created_at desc`
      : await sql`
          select * from messages
          where (${source}::text is null or source = ${source})
          order by created_at desc
        `;

  const { columns } = EXPORTS[kind];
  const csv = [
    columns.join(","),
    ...rows.map((row) => columns.map((column) => cell(row[column])).join(",")),
  ].join("\r\n");

  const date = new Date().toISOString().slice(0, 10);
  const name = source ? `${kind}-${source}` : kind;
  // Leading BOM so Excel opens the UTF-8 text (names, Urdu, emoji) correctly.
  return new Response(`﻿${csv}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="syntior-${name}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
