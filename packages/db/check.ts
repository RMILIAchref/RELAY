import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    include: { members: true, accounts: true }
  });
  console.log("USERS:", JSON.stringify(users, null, 2));

  const admins = await prisma.member.findMany();
  console.log("MEMBERS:", JSON.stringify(admins, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
