"use server";

import { checkSubmission } from "@/lib/form-guards";
import { sendNotification } from "@/lib/email";
import { consultationEmail } from "@/lib/email-templates";
import { received, saveMessage } from "@/lib/messages";
import {
  cloudinaryReady,
  deletePrivateFiles,
  uploadPrivateFile,
  type StoredFile,
} from "@/lib/cloudinary";
import { reachUs } from "@/lib/site";
import {
  checkUploads,
  consultationSchema,
  readFields,
  toFieldErrors,
  type FormState,
} from "@/lib/validation";

const FIELDS = [
  "message",
  "name",
  "company",
  "email",
  "phone",
  "contactMethod",
  "nda",
] as const;

/**
 * Keeps an uploaded file's name safe to use as an attachment name: no folder
 * parts, no control or path characters, and a sensible length.
 */
function safeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "file";
  const cleaned = base.replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "_").trim();
  return cleaned.slice(-120) || "file";
}

/**
 * Server Action for the consultation form. Same pipeline as the contact form,
 * plus optional file uploads that are emailed as attachments.
 */
export async function submitConsultation(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readFields(formData, FIELDS);

  const guard = await checkSubmission(formData, "consultation");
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
      message: `Too many requests from your connection. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      values,
    };
  }

  // Empty file inputs still send one zero-byte entry; skip those.
  const files = formData
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
  const fileError = checkUploads(files);

  const parsed = consultationSchema.safeParse(values);
  if (!parsed.success || fileError) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: {
        ...(parsed.success ? {} : toFieldErrors(parsed.error)),
        ...(fileError ? { files: fileError } : {}),
      },
      values,
    };
  }

  const attachments = await Promise.all(
    files.map(async (file) => ({
      filename: safeFileName(file.name),
      content: Buffer.from(await file.arrayBuffer()),
    })),
  );

  // Store the files privately on Cloudinary; the database keeps references.
  // If an upload fails, say so rather than silently losing the client's files.
  let stored: StoredFile[] = [];
  if (cloudinaryReady && attachments.length > 0) {
    const uploads = await Promise.allSettled(attachments.map(uploadPrivateFile));
    stored = uploads.flatMap((upload) => (upload.status === "fulfilled" ? [upload.value] : []));
    if (stored.length < attachments.length) {
      console.error("[cloudinary] Upload failed:", uploads.find((upload) => upload.status === "rejected"));
      await deletePrivateFiles(stored).catch(() => {});
      return {
        status: "error",
        message: `We could not upload your files just now. Please try again in a few minutes, or ${reachUs}.`,
        values,
      };
    }
  }

  const saved = await saveMessage({
    source: "consultation",
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    company: parsed.data.company,
    message: parsed.data.message,
    contactMethod: parsed.data.contactMethod,
    nda: parsed.data.nda === "on",
    attachments: attachments.map((file) => file.filename),
    files: stored,
  });
  // Nothing in the database points at the uploaded files, so remove them.
  if (saved === "failed") await deletePrivateFiles(stored).catch(() => {});
  const sent =
    saved === "failed"
      ? { ok: false }
      : await sendNotification(consultationEmail(parsed.data, attachments));
  if (!received(saved, sent.ok)) {
    return {
      status: "error",
      message: `We could not send your request just now. Please try again in a few minutes, or ${reachUs}.`,
      values,
    };
  }

  return {
    status: "success",
    values: { name: parsed.data.name, email: parsed.data.email },
  };
}
