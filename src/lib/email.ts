import "server-only";
import { Resend } from "resend";
import { site } from "@/lib/site";

export type EmailMessage = {
  subject: string;
  text: string;
  html: string;
  /** Set to the visitor's address so "Reply" goes to them, not to us. */
  replyTo?: string;
  /**
   * Which Syntior mailbox this belongs in, e.g. community@ for join
   * applications. Used when NOTIFICATION_TO is not set; defaults to info@.
   */
  to?: string;
  /** Files sent along with the message, e.g. consultation form uploads. */
  attachments?: { filename: string; content: Buffer }[];
};

export type SendResult =
  | { ok: true; delivered: boolean }
  | { ok: false; reason: "not-configured" | "send-failed" };

/**
 * Sends a notification email to the Syntior team through Resend.
 *
 * Configuration (see `.env.example`):
 *   RESEND_API_KEY       Resend API key
 *   NOTIFICATION_TO      Optional: send every submission here instead (testing)
 *   EMAIL_FROM           Verified sender, e.g. "Syntior <noreply@syntior.com>"
 *
 * Without NOTIFICATION_TO, each form goes to its own mailbox (`message.to`),
 * or info@syntior.com.
 *   EMAIL_DRY_RUN=true   Log instead of sending (any environment)
 *
 * With no configuration, development logs the message to the terminal so the
 * forms are usable straight after cloning. Production does NOT do this: a
 * silently dropped application is worse than an error the visitor can see.
 */
export async function sendNotification(message: EmailMessage): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  // NOTIFICATION_TO overrides everything (handy for testing); otherwise each
  // form goes to its own mailbox.
  const override = (process.env.NOTIFICATION_TO ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const recipients = override.length > 0 ? override : [message.to ?? site.emails.info];
  // `||`, not `??`: a blank `EMAIL_FROM=` in .env is an empty string, which must
  // fall back to the default too.
  const from = process.env.EMAIL_FROM || "Syntior <onboarding@resend.dev>";

  const configured = Boolean(apiKey);
  const dryRun =
    process.env.EMAIL_DRY_RUN === "true" ||
    (!configured && process.env.NODE_ENV !== "production");

  if (dryRun) {
    console.info(
      `[email:dry-run] ${message.subject}\n` +
        `To: ${recipients.join(", ")}\n` +
        (message.replyTo ? `Reply-To: ${message.replyTo}\n` : "") +
        (message.attachments?.length
          ? `Attachments: ${message.attachments
              .map((file) => `${file.filename} (${file.content.length} bytes)`)
              .join(", ")}\n`
          : "") +
        `\n${message.text}\n`,
    );
    return { ok: true, delivered: false };
  }

  if (!apiKey) {
    console.error(
      "[email] RESEND_API_KEY must be set to deliver form submissions.",
    );
    return { ok: false, reason: "not-configured" };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: recipients,
      subject: message.subject,
      text: message.text,
      html: message.html,
      replyTo: message.replyTo,
      attachments: message.attachments,
    });

    if (error) {
      console.error("[email] Resend rejected the message:", error);
      return { ok: false, reason: "send-failed" };
    }
    return { ok: true, delivered: true };
  } catch (error) {
    console.error("[email] Failed to send:", error);
    return { ok: false, reason: "send-failed" };
  }
}

export type PersonalEmail = {
  /** The person's address, e.g. an applicant. */
  to: string;
  /** Sender, e.g. "Syntior Community <community@syntior.com>". Must be on a domain verified in Resend. */
  from: string;
  /** Where replies go, e.g. community@syntior.com. */
  replyTo: string;
  /**
   * A hidden copy, e.g. to community@syntior.com, so the team's own mailbox
   * (Zoho) keeps a record of what was sent.
   */
  bcc?: string;
  subject: string;
  text: string;
  html: string;
};

/**
 * Sends one email to one person, triggered by a team member in /admin (never
 * by a public form, so the site cannot be used to mail arbitrary addresses).
 * Development without RESEND_API_KEY, or EMAIL_DRY_RUN=true, only logs it.
 */
export async function sendPersonalEmail(email: PersonalEmail): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const dryRun =
    process.env.EMAIL_DRY_RUN === "true" || (!apiKey && process.env.NODE_ENV !== "production");

  if (dryRun) {
    console.info(
      `[email:dry-run] ${email.subject}\nFrom: ${email.from}\nTo: ${email.to}\nReply-To: ${email.replyTo}\n` +
        (email.bcc ? `Bcc: ${email.bcc}\n` : "") +
        `\n${email.text}\n`,
    );
    return { ok: true, delivered: false };
  }
  if (!apiKey) return { ok: false, reason: "not-configured" };

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: email.from,
      to: [email.to],
      replyTo: email.replyTo,
      bcc: email.bcc ? [email.bcc] : undefined,
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
    if (error) {
      console.error("[email] Resend rejected the personal email:", error);
      return { ok: false, reason: "send-failed" };
    }
    return { ok: true, delivered: true };
  } catch (error) {
    console.error("[email] Failed to send personal email:", error);
    return { ok: false, reason: "send-failed" };
  }
}
