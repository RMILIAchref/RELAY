import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import DeliverableForm from "./DeliverableForm";

export default async function NewDeliverablePage({ params }: { params: { id: string } }) {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const project = await adminPrisma.project.findUnique({
    where: { id: params.id, workspace: { agencyId } }
  });

  if (!project) return notFound();

  const workspaceId = project.workspaceId;

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href={`/projects/${project.id}`} className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-2 inline-block">
          &larr; Back to Project
        </Link>
        <h2 className="text-2xl font-bold text-slate-900">Add Deliverable</h2>
        <p className="text-slate-500 mt-1">Upload a deliverable for the client to review and approve.</p>
      </div>

      <DeliverableForm projectId={project.id} workspaceId={workspaceId} />
    </div>
  );
}
