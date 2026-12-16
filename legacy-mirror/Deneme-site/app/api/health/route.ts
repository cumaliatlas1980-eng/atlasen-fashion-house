import { NextResponse } from "next/server";
import { getIntegrationStatus } from "@/lib/integrations";
import { getDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const integrations = getIntegrationStatus();
  const databaseConfigured = Boolean(process.env.DATABASE_URL);
  let databaseConnected = false;

  if (databaseConfigured) {
    try {
      const sql = getDatabase();
      if (sql) {
        const result = await sql`SELECT 1 AS healthy`;
        databaseConnected = Array.isArray(result)
          ? result.length > 0
          : "rows" in result && Array.isArray(result.rows) && result.rows.length > 0;
      }
    } catch {
      // Do not expose connection details, credentials, or provider error messages.
      databaseConnected = false;
    }
  }

  const configuredCount = integrations.filter((item) => item.configured).length;
  return NextResponse.json({
    status: databaseConfigured && !databaseConnected ? "degraded" : "ok",
    service: "atlasen-storefront",
    timestamp: new Date().toISOString(),
    readiness: {
      databaseConfigured,
      databaseConnected,
      integrationsConfigured: configuredCount,
      integrationsTotal: integrations.length
    }
  }, {
    status: databaseConfigured && !databaseConnected ? 503 : 200,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
  });
}
