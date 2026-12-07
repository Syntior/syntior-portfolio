import "server-only";
import { sql } from "@/lib/db";
import type { SaveResult } from "@/lib/applications";
import type { StoredFile } from "@/lib/cloudinary";

export type MessageSource = "contact" | "technology" | "service" | "chat" | "consultation";

export type NewMessage = {
  source: MessageSource;
  name: string;
  email: string;
  message: string;
  phone?: string;
  company?: string;
  subject?: string;
  contactMethod?: string;
  nda?: boolean;
  /** File names, for display and CSV export. */
  attachments?: string[];
  /** Files already uploaded to Cloudinary; only their references are stored. */
  files?: StoredFile[];
};

/** Saves a client message (and its file references) for /admin/messages. */
export async function saveMessage(message: NewMessage): Promise<SaveResult> {
  if (!sql) {
    console.warn("[db] DATABASE_URL is not set, so the message was not saved.");
    return "no-database";
  }

  try {
    const [row] = await sql`
      insert into messages
        (source, name, email, phone, company, subject, message, contact_method, nda, attachments)
      values (
        ${message.source},
        ${message.name},
        ${message.email},
        ${message.phone ?? ""},
        ${message.company ?? ""},
        ${message.subject ?? ""},
        ${message.message},
        ${message.contactMethod ?? ""},
        ${message.nda ?? false},
        ${message.attachments ?? []}
      )
      returning id
    `;

    for (const file of message.files ?? []) {
      await sql`
        insert into message_files (message_id, original_name, bytes, public_id, resource_type, format)
        values (${row.id}, ${file.originalName}, ${file.bytes}, ${file.publicId}, ${file.resourceType}, ${file.format})
      `;
    }
    return "saved";
  } catch (error) {
    console.error("[db] Could not save the message:", error);
    return "failed";
  }
}

/**
 * Whether a submission counts as received: saved to the database or emailed.
 * A database failure always counts as a failure, so it is never hidden
 * behind a successful email.
 */
export function received(saved: SaveResult, emailed: boolean): boolean {
  if (saved === "failed") return false;
  return saved === "saved" || emailed;
}
