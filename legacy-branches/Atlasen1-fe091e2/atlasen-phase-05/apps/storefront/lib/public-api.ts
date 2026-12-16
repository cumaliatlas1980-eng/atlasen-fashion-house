/** Returns the browser API base. Production uses same-origin Vercel rewrites so
 * session cookies stay first-party on both production and deployment preview hosts.
 */
export function getPublicApiOrigin(): string | null {
  if (process.env.NODE_ENV === 'production') return '';

  const raw = process.env.PUBLIC_API_URL ?? 'http://localhost:4000';
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password
      || url.search || url.hash || url.pathname !== '/') return null;
    return url.origin;
  } catch {
    return null;
  }
}
