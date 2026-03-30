import { PrismaClient } from '../node_modules/.prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data in reverse dependency order
  await prisma.message.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.document.deleteMany();
  await prisma.deliverable.deleteMany();
  await prisma.project.deleteMany();
  await prisma.client.deleteMany();
  await prisma.member.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.agency.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create NextAuth users (agency owners)
  const userA = await prisma.user.create({
    data: { name: 'Alice Admin', email: 'alice@acme.com', emailVerified: new Date() }
  });
  const userB = await prisma.user.create({
    data: { name: 'Bob Builder', email: 'bob@apex.com', emailVerified: new Date() }
  });

  // 2. Create Agencies
  const agencyA = await prisma.agency.create({
    data: { name: 'Acme Digital', slug: 'acme-digital', plan: 'pro' }
  });
  const agencyB = await prisma.agency.create({
    data: { name: 'Apex Design', slug: 'apex-design', plan: 'free' }
  });

  // 3. Create Workspaces
  const wsA = await prisma.workspace.create({
    data: {
      agencyId: agencyA.id,
      name: 'Google Redesign',
      slug: 'google',
      primaryColor: '#EA4335',
      customDomain: 'portal.google.relay.app'
    }
  });
  const wsB = await prisma.workspace.create({
    data: {
      agencyId: agencyB.id,
      name: 'Apple Campaign',
      slug: 'apple',
      primaryColor: '#000000',
      customDomain: 'apple.apex.relay.app'
    }
  });

  // 4. Create Members (link Users to Agencies)
  await prisma.member.create({
    data: { agencyId: agencyA.id, workspaceId: wsA.id, userId: userA.id, role: 'owner' }
  });
  await prisma.member.create({
    data: { agencyId: agencyB.id, workspaceId: wsB.id, userId: userB.id, role: 'owner' }
  });

  // 5. Create Clients
  await prisma.client.create({
    data: { workspaceId: wsA.id, email: 'larry@google.com', name: 'Larry Page', company: 'Google' }
  });
  await prisma.client.create({
    data: { workspaceId: wsB.id, email: 'tim@apple.com', name: 'Tim Cook', company: 'Apple' }
  });

  // 6. Create a Project and Deliverable in Workspace A
  const projectA = await prisma.project.create({
    data: { workspaceId: wsA.id, name: 'Homepage Redesign V2', status: 'in_progress', completion: 45 }
  });
  await prisma.deliverable.create({
    data: {
      projectId: projectA.id,
      workspaceId: wsA.id,
      title: 'Figma Prototype',
      type: 'link',
      status: 'in_review',
      linkUrl: 'https://figma.com/file'
    }
  });

  console.log('✅ Seeded database with two isolated workspaces, users, and members.');
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
