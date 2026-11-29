import "server-only";
import { isGithubUsername, normalizeGithubUsername, type GithubLookup } from "@/lib/validation";

/**
 * Looks up a GitHub account through GitHub's public REST API.
 *
 * Without a token GitHub allows 60 lookups an hour per server IP, which a busy
 * week could use up. Set GITHUB_TOKEN (a fine-grained token with no extra
 * permissions is enough) to raise that to 5,000 an hour. See `.env.example`.
 *
 * Accounts that were found are remembered for 10 minutes, so typing, the
 * final submit and a retry do not each cost a lookup. "Not found" is never
 * remembered, so someone who has just created an account is not stuck.
 */

const FOUND_TTL_MS = 10 * 60 * 1000;
const found = new Map<string, { result: Extract<GithubLookup, { status: "found" }>; at: number }>();

export async function lookupGithubUser(input: string): Promise<GithubLookup> {
  const username = normalizeGithubUsername(input);
  if (!isGithubUsername(username)) return { status: "invalid" };

  const key = username.toLowerCase();
  const cached = found.get(key);
  if (cached && Date.now() - cached.at < FOUND_TTL_MS) return cached.result;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Syntior-Website",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (response.status === 404) return { status: "not-found" };
    if (!response.ok) {
      // 403/429 = rate limited, 5xx = GitHub trouble.
      console.warn(`[github] Lookup for "${username}" failed with HTTP ${response.status}.`);
      return { status: "unavailable" };
    }

    const user = (await response.json()) as {
      login: string;
      name: string | null;
      avatar_url: string;
      type: string;
    };
    if (user.type === "Organization") return { status: "organization" };

    const result = {
      status: "found" as const,
      login: user.login,
      name: user.name,
      avatarUrl: user.avatar_url,
    };
    found.set(key, { result, at: Date.now() });
    if (found.size > 2000) found.clear();
    return result;
  } catch (error) {
    console.warn(`[github] Lookup for "${username}" failed:`, error);
    return { status: "unavailable" };
  }
}
