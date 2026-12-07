import "server-only";
import type { ConsultationInput, ContactInput, JoinInput } from "@/lib/validation";
import { contactMethodLabel, interestLabel } from "@/lib/validation";
import type { EmailMessage } from "@/lib/email";
import {
  interviewEmailParagraphs,
  interviewEmailSubject,
  type InterviewEmailInput,
} from "@/lib/interview-email";

/** Escapes text for safe use inside HTML. Submitted values are untrusted. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Keeps a value on a single line so it cannot forge extra subject lines. */
function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function row(label: string, value: string): string {
  return `<tr><td style="padding:6px 16px 6px 0;color:#6b7280;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`;
}

function wrap(title: string, rows: string, body: string): string {
  return `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.55;color:#111827">
<h2 style="margin:0 0 16px;font-size:18px">${escapeHtml(title)}</h2>
<table style="border-collapse:collapse">${rows}</table>
<div style="margin-top:20px;padding:16px;background:#f3f4f6;border-radius:8px;white-space:pre-wrap">${escapeHtml(body)}</div>
</div>`;
}

export function joinApplicationEmail(data: JoinInput): EmailMessage {
  const area = oneLine(interestLabel(data.area));
  const githubUrl = `https://github.com/${data.github}`;
  const skills = data.skills.map(oneLine).join(", ");
  const aiTools = data.aiTools.map(oneLine).join(", ");

  return {
    subject: `New contributor application: ${oneLine(data.name)} (${area})`,
    replyTo: data.email,
    text: [
      "New contributor application",
      "",
      `Name:      ${oneLine(data.name)}`,
      `Email:     ${data.email}`,
      `Mobile:    ${oneLine(data.phone)}`,
      `GitHub:    ${githubUrl} (verified)`,
      `Interest:  ${area}`,
      `Skills:    ${skills}`,
      `AI tools:  ${aiTools}`,
      `Agreed to: Community Terms and Conditions`,
      "",
      "Why they want to join:",
      data.motivation,
    ].join("\n"),
    html: wrap(
      "New contributor application",
      row("Name", data.name) +
        row("Email", data.email) +
        row("Mobile", data.phone) +
        row("GitHub", `${githubUrl} (verified)`) +
        row("Interest", area) +
        row("Skills", skills) +
        row("AI tools", aiTools) +
        row("Agreed to", "Community Terms and Conditions"),
      data.motivation,
    ),
  };
}

/** Where a contact-form message was sent from, for the email's subject line. */
const contactOrigins = {
  contact: { prefix: "Website contact", heading: "New contact message" },
  technology: { prefix: "Technology page", heading: "New message from a technology page" },
  service: { prefix: "Service page", heading: "New message from a service page" },
} as const;

export function contactMessageEmail(
  data: ContactInput,
  origin: keyof typeof contactOrigins = "contact",
): EmailMessage {
  const subject = data.subject ? oneLine(data.subject) : "New message";
  const { prefix, heading } = contactOrigins[origin];

  return {
    subject: `${prefix}: ${subject}`,
    replyTo: data.email,
    text: [
      heading,
      "",
      `Name:     ${oneLine(data.name)}`,
      `Email:    ${data.email}`,
      `Subject:  ${subject}`,
      "",
      data.message,
    ].join("\n"),
    html: wrap(
      heading,
      row("Name", data.name) + row("Email", data.email) + row("Subject", subject),
      data.message,
    ),
  };
}

export function consultationEmail(
  data: ConsultationInput,
  attachments: { filename: string; content: Buffer }[] = [],
): EmailMessage {
  const files =
    attachments.length > 0
      ? attachments.map((file) => oneLine(file.filename)).join(", ")
      : "None";
  const company = data.company ? oneLine(data.company) : "Not given";
  const phone = data.phone ? oneLine(data.phone) : "Not given";
  const method = contactMethodLabel(data.contactMethod);
  const nda = data.nda === "on" ? "Yes" : "No";
  const from = data.company ? `${oneLine(data.name)} (${company})` : oneLine(data.name);

  return {
    subject: `Consultation request: ${from}`,
    replyTo: data.email,
    text: [
      "New consultation request",
      "",
      `Name:        ${oneLine(data.name)}`,
      `Company:     ${company}`,
      `Email:       ${data.email}`,
      `Phone:       ${phone}`,
      `Contact by:  ${method}`,
      `Wants NDA:   ${nda}`,
      `Files:       ${files}`,
      "",
      data.message,
    ].join("\n"),
    html: wrap(
      "New consultation request",
      row("Name", data.name) +
        row("Company", company) +
        row("Email", data.email) +
        row("Phone", phone) +
        row("Contact by", method) +
        row("Wants NDA", nda) +
        row("Files", files),
      data.message,
    ),
    attachments: attachments.length > 0 ? attachments : undefined,
  };
}

/**
 * Interview invitation to an applicant, sent by a team member from /admin.
 * Wording lives in lib/interview-email.ts (shared with the admin preview);
 * this wraps it in the Syntior Community email design.
 */
export function interviewInvitationEmail(input: InterviewEmailInput): {
  subject: string;
  text: string;
  html: string;
} {
  const subject = oneLine(interviewEmailSubject(input.when));
  const paragraphs = interviewEmailParagraphs(input);
  const location = input.location.trim();
  const isLink = /^https?:\/\/\S+$/i.test(location);

  const htmlParagraphs = paragraphs
    .map((paragraph) => {
      // The date block gets its own highlighted box.
      if (paragraph.startsWith("Your interview is scheduled for:")) {
        const [, when, zone] = paragraph.split("\n");
        return `<div style="margin:20px 0;padding:16px 20px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe">
<p style="margin:0;font-size:13px;color:#1e40af;text-transform:uppercase;letter-spacing:.06em;font-weight:600">Your interview</p>
<p style="margin:6px 0 0;font-size:18px;font-weight:700;color:#0f172a">${escapeHtml(when)}</p>
<p style="margin:2px 0 0;font-size:13px;color:#475569">${escapeHtml(zone)}</p>
${location ? `<p style="margin:10px 0 0;font-size:14px;color:#0f172a"><strong>Where:</strong> ${isLink ? `<a href="${escapeHtml(location)}" style="color:#1d4ed8">${escapeHtml(location)}</a>` : escapeHtml(location)}</p>` : ""}
</div>`;
      }
      if (paragraph.startsWith("Where: ")) return ""; // shown inside the box
      return `<p style="margin:0 0 14px">${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`;
    })
    .join("\n");

  const html = `<div style="background:#f1f5f9;padding:24px 12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0">
<div style="background:#1d4ed8;padding:20px 28px">
<p style="margin:0;font-size:20px;font-weight:700;color:#ffffff">Syntior <span style="font-weight:400;opacity:.85">Community</span></p>
</div>
<div style="padding:28px;font-size:15px;line-height:1.6;color:#0f172a">
${htmlParagraphs}
</div>
<div style="padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b">
Syntior Community · community@syntior.com · syntior.com
</div>
</div>
</div>`;

  return { subject, text: paragraphs.join("\n\n"), html };
}
