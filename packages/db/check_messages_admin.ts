import { adminPrisma } from './src/client';

async function main() {
  const messages = await adminPrisma.message.findMany();
  console.dir(messages, { depth: null });
}

main().catch(console.error).finally(() => adminPrisma.$disconnect());
