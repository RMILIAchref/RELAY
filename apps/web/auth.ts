import NextAuth from 'next-auth';
import Resend from 'next-auth/providers/resend';
import GitHub from 'next-auth/providers/github';
import Google from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { adminPrisma } from '@relay/db';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(adminPrisma as any),
  providers: [
    Resend({ 
      from: 'onboarding@resend.dev',
      apiKey: process.env.RESEND_API_KEY
    }),
    GitHub,
    Google,
  ],
  callbacks: {
    async session({ session, user }) {
      if (user) {
        // Load memberships (Agency Admin/Staff)
        const memberships = await adminPrisma.member.findMany({
          where:  { userId: user.id },
          select: { agencyId: true, workspaceId: true, role: true },
        });
        
        // Load client portal access (Client End Users)
        const clientRecords = await adminPrisma.client.findMany({
          where: { email: user.email as string },
          select: { workspaceId: true }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (session.user as any).id = user.id;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (session.user as any).memberships = memberships;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (session.user as any).clientWorkspaces = clientRecords.map(c => c.workspaceId);
      }
      return session;
    },
  },
  pages: {
    signIn:  '/login',
    verifyRequest: '/verify-email',
    error:   '/auth-error',
  },
});
