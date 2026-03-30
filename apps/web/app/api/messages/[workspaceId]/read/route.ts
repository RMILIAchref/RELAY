import { adminPrisma } from "@relay/db";
import { getWorkspaceContext } from "@/lib/workspace";
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function PUT(req: Request, { params }: { params: { workspaceId: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { db, portalType } = await getWorkspaceContext();
  const prismaContext = portalType === 'client' && db ? db : adminPrisma;

  // We want to mark all messages in this workspace WHERE authorId is NOT the current user as read!
  // This guarantees that the sender gets their checkmarks updated dynamically.
  await prismaContext.message.updateMany({
    where: { 
       workspaceId: params.workspaceId,
       authorId: { not: session.user?.id },
       isRead: false
    },
    data: { isRead: true }
  });

  return NextResponse.json({ success: true });
}
