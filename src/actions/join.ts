"use server";

import { saveApplication } from "@/lib/applications";
import { checkSubmission } from "@/lib/form-guards";
import { lookupGithubUser } from "@/lib/github";
import { sendNotification } from "@/lib/email";
import { joinApplicationEmail } from "@/lib/email-templates";
import { reachUs, site } from "@/lib/site";
import {
  githubLookupError,
  joinSchema,
  readFields,
  toFieldErrors,
  type FormState,
} from "@/lib/validation";

const FIELDS = [
  "name",
  "email",
  "phone",
  "github",
  "area",
  "skills",
  "aiTools",
  "motivation",
  "acknowledge",
  "acceptTerms",
] as const;

/**
 * Server Action for the contributor application form.
 *
 * Order matters: cheap abuse checks first, then validation (the source of
 * truth, whatever the browser already checked), then the email.
 */
export async function submitJoinApplication(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readFields(formData, FIELDS);

  const guard = await checkSubmission(formData, "join");
  if (!guard.pass) {
    if (guard.reason === "honeypot") {
      // Look successful to the bot; send nothing.
      return {
        status: "success",
        values: { name: values.name, email: values.email },
      };
    }
    const minutes = Math.max(1, Math.ceil(guard.retryAfterSeconds / 60));
    return {
      status: "error",
      message: `Too many submissions from your connection. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      values,
    };
  }

  const parsed = joinSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  // The browser already checked the username live, but this is the check
  // that counts: only real, personal GitHub accounts get through.
  const github = await lookupGithubUser(parsed.data.github);
  if (github.status !== "found") {
    return {
      status: "error",
      message:
        github.status === "unavailable"
          ? "We couldn't reach GitHub to verify your username. Please try again in a moment."
          : "Please check the highlighted fields and try again.",
      fieldErrors: { github: githubLookupError(github.status) ?? "Check your GitHub username." },
      values,
    };
  }

  // GitHub's own spelling of the username, e.g. "OctoCat" not "octocat".
  const application = { ...parsed.data, github: github.login };

  // The database is the record the team works from (/admin); the email is a
  // heads-up. The application counts as received if either one succeeds, and
  // a database failure is never hidden behind a successful email.
  const saved = await saveApplication(application);
  if (saved === "failed") {
    return {
      status: "error",
      message: `We could not save your application just now. Please try again in a few minutes, or ${reachUs}.`,
      values,
    };
  }

  const sent = await sendNotification({
    ...joinApplicationEmail(application),
    to: site.emails.community,
  });
  if (!sent.ok) {
    if (saved !== "saved") {
      return {
        status: "error",
        message: `We could not send your application just now. Please try again in a few minutes, or ${reachUs}.`,
        values,
      };
    }
    console.warn("[join] Application saved, but the notification email was not sent.");
  }

  return {
    status: "success",
    values: { name: parsed.data.name, email: parsed.data.email },
  };
}
