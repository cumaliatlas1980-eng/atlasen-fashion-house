import "server-only";
import { neon } from "@neondatabase/serverless";

type NeonSql = ReturnType<typeof neon>;

let client: NeonSql | undefined;

/**
 * Lazily initialise the Neon HTTP driver. The connection string is server-only
 * and must never be imported by a Client Component or returned to the browser.
 * Returns null only when a deployment intentionally has no database configured.
 */
export function getDatabase(): NeonSql | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  if (!client) {
    client = neon(connectionString);
  }
  return client;
}
