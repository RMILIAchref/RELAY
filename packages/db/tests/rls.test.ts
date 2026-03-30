import { describe, it, expect, beforeAll } from 'vitest';
import { createPrismaClient, adminPrisma } from '../src/client';

describe('Row-Level Security (RLS) Cross-Tenant Isolation', () => {
  let wsAId: string;
  let wsBId: string;

  beforeAll(async () => {
    // Find the randomly seeded workspaces
    const workspaces = await adminPrisma.workspace.findMany();
    expect(workspaces.length).toBeGreaterThanOrEqual(2);
    wsAId = workspaces[0].id;
    wsBId = workspaces[1].id;
  });

  it('Workspace A context should only return Workspace A data', async () => {
    const prismaA = createPrismaClient(wsAId);

    const clients = await prismaA.client.findMany();
    expect(clients.length).toBeGreaterThan(0);

    // Assert that every returned client belongs to Workspace A
    for (const client of clients) {
      expect(client.workspaceId).toBe(wsAId);
      expect(client.workspaceId).not.toBe(wsBId);
    }
  });

  it('Deliberate cross-tenant query from A to B returns zero rows', async () => {
    const prismaA = createPrismaClient(wsAId);

    // Find a client identity we know belongs to B
    const clientB = await adminPrisma.client.findFirst({ where: { workspaceId: wsBId } });
    expect(clientB).not.toBeNull();

    // With Prisma client locked to A's RLS Context, try to query client B
    const maliciousQuery = await prismaA.client.findUnique({
      where: { id: clientB!.id }
    });

    // RLS cleanly returns null instead of leaking the row
    expect(maliciousQuery).toBeNull();
  });
});
