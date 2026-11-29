// Adds a team member who can sign in to /admin, or resets their password.
//
//   npm run admin:add -- someone@syntior.com "Their Name"
//
// Prints a new random password ONCE. Share it with that person privately
// (not by email or chat history), and run this again to reset it.
//
// The hash format must match src/lib/password.ts: scrypt$N$r$p$salt$hash.
import { randomBytes, scrypt } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const [emailArg, ...nameParts] = process.argv.slice(2);
const email = (emailArg ?? "").trim().toLowerCase();
const name = nameParts.join(" ").trim();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name) {
  console.error('Usage: npm run admin:add -- someone@syntior.com "Their Name"');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const N = 16384, R = 8, P = 1, KEY_LENGTH = 64;

function hashPassword(password) {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) =>
    scrypt(password, salt, KEY_LENGTH, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 }, (error, key) =>
      error ? reject(error) : resolve(["scrypt", N, R, P, salt.toString("base64"), key.toString("base64")].join("$")),
    ),
  );
}

// 18 random bytes → 24 URL-safe characters: strong and easy to copy.
const password = randomBytes(18).toString("base64url");
const sql = neon(process.env.DATABASE_URL);

const [row] = await sql`
  insert into admins (email, name, password_hash)
  values (${email}, ${name}, ${await hashPassword(password)})
  on conflict (email) do update set name = excluded.name, password_hash = excluded.password_hash
  returning (xmax = 0) as created
`;
// A password reset signs that person out everywhere.
if (!row.created) await sql`delete from admin_sessions where admin_id = (select id from admins where email = ${email})`;

console.log("");
console.log(row.created ? `Added ${name} <${email}>.` : `Reset the password for ${name} <${email}>.`);
console.log("");
console.log(`  Password: ${password}`);
console.log("");
console.log("This is shown only once. Sign in at /admin/login.");
