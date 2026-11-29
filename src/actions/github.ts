"use server";

import { clientAddress } from "@/lib/form-guards";
import { lookupGithubUser } from "@/lib/github";
import { rateLimit } from "@/lib/rate-limit";
import type { GithubLookup } from "@/lib/validation";

/**
 * Live check for the join form's GitHub field. Rate limited per visitor, so
 * nobody can use it to burn through the site's GitHub API allowance.
 */
export async function checkGithubUsername(username: string): Promise<GithubLookup> {
  if (typeof username !== "string" || username.length > 200) return { status: "invalid" };

  const ip = await clientAddress();
  const { allowed } = rateLimit(`github-check:${ip}`, { limit: 30, windowMs: 60 * 1000 });
  if (!allowed) return { status: "unavailable" };

  return lookupGithubUser(username);
}
