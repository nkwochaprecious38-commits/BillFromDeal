import type { NextRequest } from 'next/server';
/** Public origin of the request, correct behind reverse proxies (Hostinger, Vercel, Nginx). */
export function originOf(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') || (host?.startsWith('localhost') ? 'http' : 'https');
  return host ? `${proto}://${host}` : new URL(req.url).origin;
}
