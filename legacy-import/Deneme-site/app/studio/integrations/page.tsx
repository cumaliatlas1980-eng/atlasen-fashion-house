import { notFound } from "next/navigation";

export const metadata = { title: "ATLASEN Studio" };

/**
 * The Studio dashboard is intentionally not exposed until real admin
 * authentication (MFA + role checks) has been implemented. Hiding a route
 * is not a substitute for authentication; this is only a temporary fail-closed
 * gate while the protected admin module is not available.
 */
export default function IntegrationsPage() {
  notFound();
}
