"use server";

import { checkSubmission } from "@/lib/form-guards";
import { sendNotification } from "@/lib/email";
import { contactMessageEmail } from "@/lib/email-templates";
import { received, saveMessage } from "@/lib/messages";
import { reachUs } from "@/lib/site";
import {
  contactSchema,
  readFields,
  toFieldErrors,
  type FormState,
} from "@/lib/validation";

const FIELDS = ["name", "email", "subject", "message"] as const;

/** Server Action for the contact form. Same pipeline as the join form. */
export async function submitContactMessage(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readFields(formData, FIELDS);

  const guard = await checkSubmission(formData, "contact");
  if (!guard.pass) {
    if (guard.reason === "honeypot") {
      return {
        status: "success",
        values: { name: values.name, email: values.email },
      };
    }
    const minutes = Math.max(1, Math.ceil(guard.retryAfterSeconds / 60));
    return {
      status: "error",
      message: `Too many messages from your connection. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      values,
    };
  }

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  // Forms on technology and service pages say where they are; anything else
  // is the contact page.
  const origin = formData.get("origin");
  const source = origin === "technology" || origin === "service" ? origin : "contact";

  const saved = await saveMessage({ source, ...parsed.data });
  const sent =
    saved === "failed"
      ? { ok: false }
      : await sendNotification(contactMessageEmail(parsed.data, source));
  if (!received(saved, sent.ok)) {
    return {
      status: "error",
      message: `We could not send your message just now. Please try again in a few minutes, or ${reachUs}.`,
      values,
    };
  }

  return {
    status: "success",
    values: { name: parsed.data.name, email: parsed.data.email },
  };
}
