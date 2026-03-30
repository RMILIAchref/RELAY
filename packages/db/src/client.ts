import { PrismaClient } from '.prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const adminPrisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = adminPrisma;
}

export function createPrismaClient(workspaceId: string) {
  // Rather than spawning a brand new connection pool per request, 
  // we lightweight-extend the existing global singleton pool.
  return adminPrisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          // Wrap every operation in a transaction that sets the RLS context
          const [, , result] = await adminPrisma.$transaction([
            adminPrisma.$executeRaw`SET LOCAL ROLE relay_app`,
            adminPrisma.$executeRaw`SELECT set_config('relay.workspace_id', ${workspaceId}, true)`,
            query(args),
          ]);
          return result;
        },
      },
    },
  });
}

// Usage — one lightweight client extension per request, scoped to the resolved workspace
export type TenantPrisma = ReturnType<typeof createPrismaClient>;
