import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const messages = await prisma.message.findMany();
  console.dir(messages, { depth: null });
}

main().catch(console.error).finally(() => prisma.$disconnect());
