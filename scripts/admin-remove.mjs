// Removes a team member's access to /admin (and signs them out).
//
//   npm run admin:remove -- someone@syntior.com
//   npm run admin:list
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const email = (process.argv[2] ?? "").trim().toLowerCase();

if (!email || email === "--list") {
  const admins = await sql`select email, name, created_at, last_login_at from admins order by created_at`;
  if (admins.length === 0) console.log("No team members yet. Add one with npm run admin:add.");
  for (const admin of admins) {
    const last = admin.last_login_at ? new Date(admin.last_login_at).toISOString().slice(0, 16) : "never";
    console.log(`${admin.email}  (${admin.name})  last sign-in: ${last}`);
  }
  process.exit(0);
}

const removed = await sql`delete from admins where email = ${email} returning name`;
console.log(removed.length ? `Removed ${removed[0].name} <${email}>.` : `No team member with the email ${email}.`);
