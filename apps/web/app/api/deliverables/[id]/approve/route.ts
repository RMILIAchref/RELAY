import { getWorkspaceContext } from "@/lib/workspace";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  const { db, workspaceId } = await getWorkspaceContext();
  if (!session || !db || !workspaceId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const deliverable = await db.deliverable.findUnique({
    where: { id: params.id },
    include: { project: true }
  });

  if (!deliverable) return Response.json({ error: "Not Found" }, { status: 404 });

  await db.deliverable.update({
    where: { id: params.id },
    data: { approvedAt: new Date() }
  });

  // Log activity
  await db.activityLog.create({
    data: {
      action: `Approved deliverable: ${deliverable.title}`,
      workspaceId: workspaceId,
      actorId: deliverable.workspaceId,
      actorType: 'client',
      entityType: 'deliverable',
      entityId: deliverable.id
    }
  });

  revalidatePath(`/projects/${deliverable.projectId}`);
  
  const host = req.headers.get("host") || "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  
  return Response.redirect(`${protocol}://${host}/projects/${deliverable.projectId}`, 303);
}
