import "server-only";
import { sql } from "@/lib/db";
import type { JoinInput } from "@/lib/validation";

export type SaveResult = "saved" | "no-database" | "failed";

/**
 * Saves a community application to the `applications` table, where the team
 * reviews it on /admin. The review fields (status, interview date, notes)
 * start at their defaults.
 */
export async function saveApplication(application: JoinInput): Promise<SaveResult> {
  if (!sql) {
    console.warn("[db] DATABASE_URL is not set, so the application was not saved.");
    return "no-database";
  }

  try {
    await sql`
      insert into applications
        (name, email, phone, github, area, skills, ai_tools, motivation)
      values (
        ${application.name},
        ${application.email},
        ${application.phone},
        ${application.github},
        ${application.area},
        ${application.skills},
        ${application.aiTools},
        ${application.motivation}
      )
    `;
    return "saved";
  } catch (error) {
    console.error("[db] Could not save the application:", error);
    return "failed";
  }
}
