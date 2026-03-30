import { headers } from 'next/headers';
import { adminPrisma, createPrismaClient } from '@relay/db';
import { cache } from 'react';

// cache() memoises per request — safe to call from multiple components
export const getWorkspaceContext = cache(async () => {
  const h = headers();
  const hostname   = h.get('x-relay-hostname') || h.get('host') || '';
  let portalType = h.get('x-relay-portal-type') as 'admin' | 'client' | null;

  // Fallback if accessed via API route causing it to skip middleware header injection
  if (!portalType) {
    if (hostname === 'localhost' || hostname === 'localhost:3000' || hostname === 'localhost:3001' || hostname === 'app.relay.app') {
      portalType = 'admin';
    } else {
      portalType = 'client';
    }
  }

  // Admin portal — no workspace scoping needed
  if (portalType === 'admin') {
    return { workspaceId: null, agencyId: null, db: null, portalType: 'admin' as const };
  }

  // Client portal — resolve workspace from hostname
  const workspace = await resolveWorkspaceFromHostname(hostname);

  if (!workspace) {
    return { workspaceId: null, agencyId: null, db: null, portalType: 'client' as const };
  }

  // RLS-scoped Prisma client — every query is automatically filtered to this workspace
  const db = createPrismaClient(workspace.id);

  return {
    workspaceId: workspace.id,
    agencyId:    workspace.agencyId,
    db,
    portalType: 'client' as const,
  };
});

async function resolveWorkspaceFromHostname(hostname: string) {
  if (!hostname) return null;

  // 1. Check exact custom domain match
  const byDomain = await adminPrisma.workspace.findUnique({
    where: { customDomain: hostname },
    select: { id: true, agencyId: true },
  });
  if (byDomain) return byDomain;

  // 2. Check subdomain match: acme.agency.relay.app or acme.agency.localhost:3000
  const baseDomains = ['relay.app', 'localhost:3000', 'localhost:3001'];
  for (const base of baseDomains) {
    if (hostname.endsWith(`.${base}`)) {
      const sub = hostname.slice(0, hostname.length - base.length - 1);
      const parts = sub.split('.');
      if (parts.length === 2) {
        const [workspaceSlug, agencySlug] = parts;
        const ws = await adminPrisma.workspace.findFirst({
          where: { slug: workspaceSlug, agency: { slug: agencySlug } },
          select: { id: true, agencyId: true },
        });
        if (ws) return ws;
      }
    }
  }

  return null;
}
