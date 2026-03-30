import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware runs in the Edge Runtime — no Prisma, no Node.js APIs.
 * We resolve the portal type (admin vs client) purely from the hostname,
 * then rewrite the URL to the matching /admin or /portal directory.
 * The actual DB lookup (workspace ID) happens in server components via
 * lib/workspace.ts which reads from the injected x-relay-* headers.
 */
export async function middleware(req: NextRequest) {
  const hostname = req.headers.get('host') ?? '';
  const { pathname } = req.nextUrl;

  // Skip API routes, Next.js internals and auth paths
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/verify-email') ||
    pathname.startsWith('/auth-error')
  ) {
    return NextResponse.next();
  }

  const portalType = resolvePortalType(hostname);
  const rewriteUrl = req.nextUrl.clone();

  // Only rewrite if not already inside /admin or /portal
  if (!pathname.startsWith('/admin') && !pathname.startsWith('/portal')) {
    const targetDir = portalType === 'admin' ? 'admin' : 'portal';
    rewriteUrl.pathname = `/${targetDir}${pathname === '/' ? '/dashboard' : pathname}`;
  }

  const response = NextResponse.rewrite(rewriteUrl);
  response.headers.set('x-relay-portal-type', portalType);
  response.headers.set('x-relay-hostname', hostname);

  return response;
}

/**
 * Determine portal type purely from hostname — no DB call needed.
 * - localhost / app.relay.app  →  admin
 * - anything.else              →  client (workspace resolved in server component)
 */
function resolvePortalType(hostname: string): 'admin' | 'client' {
  // Local development: plain localhost with no subdomain → admin
  if (hostname === 'localhost' || hostname === 'localhost:3000' || hostname === 'localhost:3001') {
    return 'admin';
  }
  // app.relay.app → admin portal
  if (hostname === 'app.relay.app') {
    return 'admin';
  }
  // Everything else (subdomains / custom domains) → client portal
  return 'client';
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
