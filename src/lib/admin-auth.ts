import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";

/*
 * Admin sessions (the "data access layer" for /admin).
 *
 * The browser keeps a random token in an httpOnly cookie. The database keeps
 * only the token's SHA-256 hash, so a leaked database cannot be used to log
 * in. Every admin page and admin action calls requireAdmin() first.
 */

export const SESSION_COOKIE = "syntior_admin";
const SESSION_DAYS = 7;

export type Admin = { id: string; email: string; name: string };

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** Starts a session for an admin and sets the cookie. Call from a Server Action. */
export async function createSession(adminId: string) {
  if (!sql) throw new Error("DATABASE_URL is not set.");

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await sql`
    insert into admin_sessions (token_hash, admin_id, expires_at)
    values (${hashToken(token)}, ${adminId}, ${expiresAt.toISOString()})
  `;
  // Tidy up: remove sessions that have expired.
  await sql`delete from admin_sessions where expires_at < now()`;

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** The logged-in admin, or null. Cached for one request. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (!sql) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await sql`
    select a.id, a.email, a.name
    from admin_sessions s
    join admins a on a.id = s.admin_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now()
    limit 1
  `;
  return (rows[0] as Admin | undefined) ?? null;
});

/** The logged-in admin; sends anyone else to the login page. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/**
 * Signs an admin out everywhere except this browser, e.g. after a password
 * change. Call from a Server Action.
 */
export async function endOtherSessions(adminId: string) {
  if (!sql) return;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const keep = token ? hashToken(token) : "";
  await sql`delete from admin_sessions where admin_id = ${adminId} and token_hash <> ${keep}`;
}

/** Ends the current session. Call from a Server Action. */
export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token && sql) await sql`delete from admin_sessions where token_hash = ${hashToken(token)}`;
  store.delete(SESSION_COOKIE);
}
