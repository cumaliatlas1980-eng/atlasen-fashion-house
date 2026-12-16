import "server-only";
import { neon } from "@neondatabase/serverless";

export function getReadOnlyDatabase() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error("DATABASE_URL is not configured for this deployment.");
  return neon(connectionString);
}
