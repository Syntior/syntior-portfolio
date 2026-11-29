import { z } from "zod";

/**
 * Validation shared by the browser and the server. The client uses it for
 * instant feedback; the server runs the same schemas again and is the source
 * of truth, since anything sent from a browser can be forged.
 */

/** Shortest password a team member may choose for /admin. */
export const MIN_PASSWORD_LENGTH = 12;

/** Name of the hidden honeypot input. Real visitors never see or fill it. */
export const HONEYPOT_FIELD = "hp_website";

export const interestAreas = [
  { value: "full-stack", label: "Full-Stack" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "mobile", label: "Mobile" },
  { value: "qa", label: "QA" },
  { value: "ui-ux", label: "UI/UX" },
  { value: "devops", label: "DevOps" },
] as const;

export function interestLabel(value: string): string {
  return interestAreas.find((area) => area.value === value)?.label ?? value;
}

/**
 * Accepts "octocat", "@octocat" or a pasted profile URL and returns the bare
 * username, so applicants do not trip over formatting.
 */
export function normalizeGithubUsername(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");
}

// GitHub usernames: 1–39 chars, alphanumeric or single hyphens, and cannot
// start or end with a hyphen.
const GITHUB_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

/** Is this (already normalized) string shaped like a GitHub username? */
export function isGithubUsername(value: string): boolean {
  return GITHUB_USERNAME.test(value);
}

/** Result of checking a username against GitHub (see lib/github.ts). */
export type GithubLookup =
  | { status: "found"; login: string; name: string | null; avatarUrl: string }
  /** No GitHub account has this username. */
  | { status: "not-found" }
  /** The username belongs to an organization, not a person. */
  | { status: "organization" }
  /** Not shaped like a GitHub username, so GitHub was not asked. */
  | { status: "invalid" }
  /** GitHub could not be reached, or we are checking too often. */
  | { status: "unavailable" };

/** What to tell the applicant for a lookup that did not find a person. */
export function githubLookupError(status: string): string | undefined {
  switch (status) {
    case "not-found":
      return "We couldn't find that GitHub account. Check the spelling.";
    case "organization":
      return "That is an organization. Enter your personal GitHub username.";
    case "invalid":
      return "Enter a valid GitHub username, for example octocat.";
    case "unavailable":
      return "We couldn't reach GitHub to check this username. Please try again in a moment.";
    default:
      return undefined;
  }
}

const name = z
  .string()
  .min(2, "Please enter your name.")
  .max(100, "Please keep your name under 100 characters.");

const email = z
  .email("Enter a valid email address.")
  .max(254, "That email address is too long.");

export const joinSchema = z.object({
  name,
  email,
  github: z
    .string()
    .transform(normalizeGithubUsername)
    .pipe(
      z
        .string()
        .regex(GITHUB_USERNAME, "Enter a valid GitHub username, for example octocat."),
    ),
  phone: z
    .string()
    .regex(/^\+?[\d\s()-]+$/, "Enter a valid mobile number, for example +92 300 1234567.")
    .refine(
      (value) => phoneDigits(value) >= 7 && phoneDigits(value) <= 15,
      "Enter a valid mobile number, for example +92 300 1234567.",
    ),
  // Free text, since applicants can type their own area ("Other").
  area: z
    .string()
    .min(2, "Choose an area of interest, or type your own.")
    .max(60, "Please keep the area under 60 characters."),
  skills: z
    .string()
    .transform(splitSkills)
    .pipe(
      z
        .array(z.string().max(40, "Please keep each skill under 40 characters."))
        .min(1, "Add at least one skill.")
        .max(15, "Choose up to 15 skills."),
    ),
  aiTools: z
    .string()
    .transform(splitSkills)
    .pipe(
      z
        .array(z.string().max(80, "Please keep this under 80 characters."))
        .min(1, "Tick at least one option, or choose “None yet”.")
        .max(25, "Please choose fewer tools."),
    ),
  motivation: z
    .string()
    .min(20, "Tell us a little more, at least 20 characters.")
    .max(1500, "Please keep this under 1,500 characters."),
  acknowledge: z.literal("on", "Please confirm to submit your application."),
  acceptTerms: z.literal("on", "Please accept the Community Terms and Conditions to apply."),
});

/** Separator for the skills list in the form's hidden field. */
export const SKILL_SEPARATOR = "|";

/** "React|Node.js|" → ["React", "Node.js"]. */
export function splitSkills(value: string): string[] {
  return value
    .split(SKILL_SEPARATOR)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export const contactSchema = z.object({
  name,
  email,
  subject: z.string().max(150, "Please keep the subject under 150 characters."),
  message: z
    .string()
    .min(10, "Please write a short message, at least 10 characters.")
    .max(3000, "Please keep your message under 3,000 characters."),
});

export const contactMethods = [
  { value: "any", label: "Any" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
] as const;

export function contactMethodLabel(value: string): string {
  return contactMethods.find((method) => method.value === value)?.label ?? value;
}

const phoneDigits = (value: string) => value.replace(/\D/g, "").length;

/**
 * File uploads on the consultation form. The total stays under 4 MB because
 * Vercel rejects request bodies over 4.5 MB (and next.config.ts allows 4.5 MB
 * for Server Actions to match).
 */
export const uploadLimits = {
  maxFiles: 5,
  maxTotalBytes: 4 * 1024 * 1024,
  extensions: [
    ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
    ".odt", ".ods", ".odp", ".rtf", ".txt", ".csv", ".md",
    ".png", ".jpg", ".jpeg", ".webp",
  ],
} as const;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot).toLowerCase();
}

/**
 * Checks a set of uploads against `uploadLimits`. Returns a message for the
 * visitor, or null when the files are fine. Runs in the browser and again on
 * the server.
 */
export function checkUploads(files: { name: string; size: number }[]): string | null {
  if (files.length > uploadLimits.maxFiles) {
    return `You can attach up to ${uploadLimits.maxFiles} files.`;
  }
  const allowed: readonly string[] = uploadLimits.extensions;
  const rejected = files.find((file) => !allowed.includes(extensionOf(file.name)));
  if (rejected) {
    return `“${rejected.name}” is not a supported file type. Use documents, spreadsheets, slides or images.`;
  }
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > uploadLimits.maxTotalBytes) {
    return `Files can be up to ${formatBytes(uploadLimits.maxTotalBytes)} in total. These are ${formatBytes(total)}.`;
  }
  return null;
}

/** The "Need a consultation?" form. Phone is only required when chosen. */
export const consultationSchema = z
  .object({
    message: z
      .string()
      .min(10, "Please tell us a little more, at least 10 characters.")
      .max(3000, "Please keep your message under 3,000 characters."),
    name,
    company: z
      .string()
      .max(150, "Please keep the company name under 150 characters.")
      .optional()
      .default(""),
    email,
    phone: z
      .string()
      .max(30, "That phone number is too long.")
      .regex(/^[+\d\s().-]*$/, "Use digits, spaces and + ( ) - only.")
      .optional()
      .default(""),
    contactMethod: z.enum(["any", "email", "phone"], "Choose how we should contact you."),
    /** A checked checkbox sends "on"; an unchecked one sends nothing. */
    nda: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    const digits = phoneDigits(data.phone);
    if (data.contactMethod === "phone" && digits === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Add a phone number so we can call you.",
      });
    } else if (digits > 0 && digits < 7) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Enter a full phone number, including the country code.",
      });
    }
  });

export type JoinInput = z.infer<typeof joinSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ConsultationInput = z.infer<typeof consultationSchema>;

/** What a form action returns to `useActionState`. */
export type FormState = {
  status: "idle" | "success" | "error";
  /** Form-level message: a failure reason or the confirmation text. */
  message?: string;
  /** Per-field messages, keyed by field name. */
  fieldErrors?: Record<string, string>;
  /**
   * The values that were submitted. React resets uncontrolled inputs after a
   * form action, so these are fed back in as `defaultValue`s to keep what the
   * visitor typed when validation fails.
   */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

/** Reads the named fields from FormData as trimmed strings. */
export function readFields<K extends string>(
  formData: FormData,
  keys: readonly K[],
): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const key of keys) {
    const value = formData.get(key);
    out[key] = typeof value === "string" ? value.trim() : "";
  }
  return out;
}

/** Collapses zod's issues into one message per field (the first one wins). */
export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const flat = z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
  const out: Record<string, string> = {};
  for (const [field, messages] of Object.entries(flat)) {
    if (messages && messages.length > 0) out[field] = messages[0];
  }
  return out;
}
