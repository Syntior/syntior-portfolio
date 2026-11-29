import "server-only";
import { neon } from "@neondatabase/serverless";

/**
 * Neon Postgres client, or null when DATABASE_URL is not set (for example a
 * fresh clone without .env.local). Tables live in db/schema.sql; create them
 * with `npm run db:setup`.
 */
export const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
