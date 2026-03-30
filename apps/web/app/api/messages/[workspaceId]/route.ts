import { adminPrisma } from "@relay/db";
import { getWorkspaceContext } from "@/lib/workspace";
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { workspaceId: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { db, portalType } = await getWorkspaceContext();
  
  // Either they are securely inside a client workspace using RLS (db), or they are an admin
  // If admin, we use adminPrisma to securely fetch the designated workspace.
  const prismaContext = portalType === 'client' && db ? db : adminPrisma;

  // Let's verify the user has access. If admin, check database membership.
  if (portalType === 'admin') {
    const isMember = await adminPrisma.member.findFirst({
        where: { userId: session.user?.id as string }
    });
    if (!isMember) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages = await prismaContext.message.findMany({
    where: { workspaceId: params.workspaceId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(messages);
}

export async function POST(req: Request, { params }: { params: { workspaceId: string } }) {
  const session = await auth();
  const userId = session?.user?.id as string;
  
  if (!session || !userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, isMeetingCard, meetingUrl } = await req.json();
  const { db, portalType } = await getWorkspaceContext();
  
  const prismaContext = portalType === 'client' && db ? db : adminPrisma;

  let authorName = session?.user?.name || "Unknown";
  let authorType = "member";

  if (portalType === 'client') {
    authorType = "client";
    // For clients, try to fetch their specific Client record name
    const client = await adminPrisma.client.findFirst({
        where: { email: (session?.user?.email || "") as string, workspaceId: params.workspaceId }
    });
    if (client) authorName = client.name;
  } else {
    // For admins, verify they are actually a member
    const member = await adminPrisma.member.findFirst({
        where: { userId }
    });
    if (!member) return NextResponse.json({ error: "Unauthorized Admin" }, { status: 401 });
  }

  const message = await prismaContext.message.create({
    data: {
      content,
      workspaceId: params.workspaceId,
      authorId: userId,
      authorName,
      authorType,
      isMeetingCard: isMeetingCard || false,
      meetingUrl: meetingUrl || null,
    }
  });

  return NextResponse.json(message);
}
