"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { createSession, endOtherSessions, endSession, requireAdmin } from "@/lib/admin-auth";
import {
  formatInterviewWhen,
  fromLocalInput,
  getApplication,
  isStatus,
  isUuid,
} from "@/lib/admin-applications";
import { sendPersonalEmail } from "@/lib/email";
import { interviewInvitationEmail } from "@/lib/email-templates";
import { site } from "@/lib/site";
import { getMessageFile, isMessageStatus } from "@/lib/admin-messages";
import { deletePrivateFiles } from "@/lib/cloudinary";
import { clientAddress } from "@/lib/form-guards";
import { DUMMY_HASH, hashPassword, verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { MIN_PASSWORD_LENGTH } from "@/lib/validation";

export type AdminFormState = { status: "idle" | "error" | "success"; message?: string };

/** Logs a team member in. Same message for every failure, so it reveals nothing. */
export async function loginAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const ip = await clientAddress();
  const { allowed, retryAfterSeconds } = rateLimit(`admin-login:${ip}`, {
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!allowed) {
    const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
    return { status: "error", message: `Too many attempts. Try again in about ${minutes} minutes.` };
  }

  if (!sql) return { status: "error", message: "The database is not connected." };

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const rows = email ? await sql`select id, password_hash from admins where email = ${email} limit 1` : [];
  const admin = rows[0] as { id: string; password_hash: string } | undefined;
  // Always run a hash check, so a wrong email takes as long as a wrong password.
  const valid = await verifyPassword(password, admin?.password_hash ?? DUMMY_HASH);

  if (!admin || !valid) return { status: "error", message: "Incorrect email or password." };

  await sql`update admins set last_login_at = now() where id = ${admin.id}`;
  await createSession(admin.id);
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

/**
 * Lets a signed-in team member change their own password. Needs the current
 * password, and signs them out on every other device afterwards.
 */
export async function changePasswordAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const admin = await requireAdmin();
  if (!sql) return { status: "error", message: "The database is not connected." };

  const { allowed } = rateLimit(`admin-password:${admin.id}`, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (!allowed) return { status: "error", message: "Too many attempts. Try again in a few minutes." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < MIN_PASSWORD_LENGTH) {
    return { status: "error", message: `The new password must be at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  if (next.length > 128) return { status: "error", message: "The new password is too long." };
  if (next !== confirm) return { status: "error", message: "The new passwords do not match." };
  if (next === current) return { status: "error", message: "Choose a password different from your current one." };

  const [row] = await sql`select password_hash from admins where id = ${admin.id} limit 1`;
  if (!row || !(await verifyPassword(current, row.password_hash as string))) {
    return { status: "error", message: "Your current password is incorrect." };
  }

  await sql`update admins set password_hash = ${await hashPassword(next)} where id = ${admin.id}`;
  await endOtherSessions(admin.id);
  return { status: "success", message: "Password changed. You have been signed out on other devices." };
}

/** Saves the team's review of one application: status, interview time, notes. */
export async function updateApplicationAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  if (!sql) return { status: "error", message: "The database is not connected." };

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const interviewRaw = String(formData.get("interview_at") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").slice(0, 5000);

  if (!isUuid(id)) return { status: "error", message: "Unknown application." };
  if (!isStatus(status)) return { status: "error", message: "Choose a valid status." };

  const interviewAt = interviewRaw ? fromLocalInput(interviewRaw) : null;
  if (interviewRaw && !interviewAt) return { status: "error", message: "Enter a valid interview date and time." };

  const updated = await sql`
    update applications
    set status = ${status},
        interview_at = ${interviewAt ? interviewAt.toISOString() : null},
        notes = ${notes},
        updated_at = now()
    where id = ${id}
    returning id
  `;
  if (updated.length === 0) return { status: "error", message: "This application no longer exists." };

  // Refresh the status badge, "last updated" time and the list.
  revalidatePath(`/admin/applications/${id}`);
  revalidatePath("/admin");
  return { status: "success", message: "Saved." };
}

/** Saves the team's handling of one client message: status and notes. */
export async function updateMessageAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  if (!sql) return { status: "error", message: "The database is not connected." };

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const notes = String(formData.get("notes") ?? "").slice(0, 5000);
  if (!isUuid(id)) return { status: "error", message: "Unknown message." };
  if (!isMessageStatus(status)) return { status: "error", message: "Choose a valid status." };

  const updated = await sql`
    update messages set status = ${status}, notes = ${notes}, updated_at = now()
    where id = ${id} returning id
  `;
  if (updated.length === 0) return { status: "error", message: "This message no longer exists." };

  revalidatePath(`/admin/messages/${id}`);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return { status: "success", message: "Saved." };
}

/** Marks a new message as read when a team member opens it. */
export async function markMessageReadAction(id: string) {
  await requireAdmin();
  if (!sql || !isUuid(id)) return;
  await sql`update messages set status = 'read', updated_at = now() where id = ${id} and status = 'new'`;
  revalidatePath("/admin", "layout");
}

const CLEANUP_TARGETS = {
  "archived-messages": "archived messages",
  "rejected-applications": "rejected applications",
} as const;

/**
 * Deletes old records to free space. Only archived messages or rejected
 * applications, only older than the chosen age, and only after the team
 * member types DELETE. Download a CSV backup first.
 */
export async function cleanupAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  if (!sql) return { status: "error", message: "The database is not connected." };

  const target = String(formData.get("target") ?? "") as keyof typeof CLEANUP_TARGETS;
  const months = Number(formData.get("months"));
  const confirm = String(formData.get("confirm") ?? "").trim();

  if (!(target in CLEANUP_TARGETS)) return { status: "error", message: "Choose what to delete." };
  if (![3, 6, 12, 24].includes(months)) return { status: "error", message: "Choose a valid age." };
  if (confirm !== "DELETE") return { status: "error", message: "Type DELETE to confirm." };

  // Files of the messages about to be deleted: remove them from Cloudinary
  // first, so no orphaned files keep using storage.
  if (target === "archived-messages") {
    const files = await sql`
      select f.public_id, f.resource_type from message_files f
      join messages m on m.id = f.message_id
      where m.status = 'archived' and m.updated_at < now() - make_interval(months => ${months})
    `;
    try {
      await deletePrivateFiles(
        files.map((file) => ({ publicId: file.public_id as string, resourceType: file.resource_type as string })),
      );
    } catch (error) {
      console.error("[cloudinary] Could not delete files during clean-up:", error);
      return { status: "error", message: "Could not delete the attached files from Cloudinary. Nothing was deleted; please try again." };
    }
  }

  const deleted =
    target === "archived-messages"
      ? await sql`
          delete from messages
          where status = 'archived' and updated_at < now() - make_interval(months => ${months})
          returning id`
      : await sql`
          delete from applications
          where status = 'rejected' and updated_at < now() - make_interval(months => ${months})
          returning id`;
  // Expired sign-ins are always safe to remove.
  await sql`delete from admin_sessions where expires_at < now()`;

  revalidatePath("/admin", "layout");
  const count = deleted.length;
  return {
    status: "success",
    message: `Deleted ${count} ${CLEANUP_TARGETS[target]} older than ${months} months.`,
  };
}

/**
 * Emails the interview invitation to an applicant, from Syntior Community.
 * Uses the saved interview time (not unsaved changes in the form).
 */
export async function sendInterviewEmailAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const admin = await requireAdmin();
  if (!sql) return { status: "error", message: "The database is not connected." };

  const id = String(formData.get("id") ?? "");
  const subject = String(formData.get("subject") ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
  const location = String(formData.get("location") ?? "").trim().slice(0, 300);
  const note = String(formData.get("note") ?? "").trim().slice(0, 2000);

  const application = await getApplication(id);
  if (!application) return { status: "error", message: "Unknown application." };
  if (!application.interview_at) {
    return { status: "error", message: "Save an interview date and time first." };
  }

  const when = formatInterviewWhen(application.interview_at);
  const email = interviewInvitationEmail({
    name: application.name,
    when,
    location,
    note,
    sender: admin.name,
  });

  const sent = await sendPersonalEmail({
    to: application.email,
    from: `Syntior Community <${site.emails.community}>`,
    replyTo: site.emails.community,
    // A copy lands in the community@ inbox (Zoho), as a record of what was sent.
    bcc: site.emails.community,
    subject: subject || email.subject,
    text: email.text,
    html: email.html,
  });

  if (!sent.ok) {
    return {
      status: "error",
      message:
        sent.reason === "not-configured"
          ? "Email is not set up yet (RESEND_API_KEY is missing)."
          : "The email could not be sent. Check that syntior.com is verified in Resend, then try again.",
    };
  }

  // Only a real delivery counts as "sent"; test mode leaves the record alone.
  if (sent.delivered) {
    await sql`
      update applications
      set interview_email_sent_at = now(), interview_email_sent_by = ${admin.name}
      where id = ${application.id}
    `;
    revalidatePath(`/admin/applications/${application.id}`);
  }
  return {
    status: "success",
    message: sent.delivered
      ? `Sent to ${application.email}.`
      : "Test mode: the email was printed in the server terminal, not sent (Resend is not set up on this computer).",
  };
}

/**
 * Deletes one client file from Cloudinary and its reference from the
 * database. The message itself stays. The page asks to confirm first.
 */
export async function deleteFileAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  if (!sql) return { status: "error", message: "The database is not connected." };

  const file = await getMessageFile(String(formData.get("id") ?? ""));
  if (!file) return { status: "error", message: "That file was not found. It may already be deleted." };

  try {
    await deletePrivateFiles([{ publicId: file.public_id, resourceType: file.resource_type }]);
  } catch (error) {
    console.error("[cloudinary] Could not delete file:", error);
    return { status: "error", message: "The file could not be deleted from Cloudinary. Nothing was changed; please try again." };
  }
  await sql`delete from message_files where id = ${file.id}`;

  revalidatePath("/admin", "layout");
  return { status: "success", message: `Deleted ${file.original_name}.` };
}
