import { adminPrisma } from '@relay/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const hostname = searchParams.get('hostname');
  if (!hostname) return Response.json(null, { status: 400 });

  if (hostname.includes('localhost') && !hostname.includes('.')) {
      return Response.json({ id: null, agencyId: null, type: 'admin' });
  }

  // 1. Exact custom domain match: portal.clientco.com
  const byDomain = await adminPrisma.workspace.findUnique({
    where: { customDomain: hostname },
    select: { id: true, agencyId: true },
  });
  if (byDomain) return Response.json({ ...byDomain, type: 'client' });

  // 2. Subdomain match: acme.agencyslug.relay.app
  const isLocalhost = hostname.includes('localhost');
  const baseDomain = isLocalhost ? 'localhost:3000' : 'relay.app';
  const parts = hostname.replace(`.${baseDomain}`, '').split('.');
  
  if (parts.length === 2) {
    const [workspaceSlug, agencySlug] = parts;
    const ws = await adminPrisma.workspace.findFirst({
      where: { slug: workspaceSlug, agency: { slug: agencySlug } },
      select: { id: true, agencyId: true },
    });
    if (ws) return Response.json({ ...ws, type: 'client' });
  }

  // 3. Admin portal: app.relay.app or {agencyslug}.relay.app
  if (hostname === `app.${baseDomain}`) {
     return Response.json({ id: null, agencyId: null, type: 'admin' });
  }

  return Response.json(null, { status: 404 });
}
