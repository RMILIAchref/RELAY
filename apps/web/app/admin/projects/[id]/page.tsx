import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function AdminProjectDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const project = await adminPrisma.project.findUnique({
    where: {
      id: params.id,
      workspace: { agencyId } // Ensure this project belongs to the user's agency
    },
    include: {
      workspace: true,
      deliverables: { orderBy: { createdAt: 'desc' } }
    }
  });

  if (!project) return notFound();

  return (
    <div>
       <div className="mb-6">
          <Link href="/projects" className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-2 inline-block">
             &larr; Back to Projects
          </Link>
          <div className="flex justify-between items-start">
             <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{project.name}</h1>
                <p className="text-slate-600 max-w-2xl">{project.description}</p>
             </div>
             <div className="flex gap-2">
                <Link href={`/projects/${project.id}/edit`} className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded text-sm hover:bg-slate-50 font-medium transition">
                  Edit Project
                </Link>
                <Link href={`/projects/${project.id}/deliverables/new`} className="bg-slate-900 text-white px-4 py-2 rounded text-sm hover:bg-slate-800 font-medium transition">
                  + Add Deliverable
                </Link>
             </div>
          </div>
       </div>

       <div className="bg-white border text-sm rounded-xl overflow-hidden mb-8">
          <div className="grid grid-cols-3 divide-x border-b">
             <div className="p-4">
                <div className="text-slate-500 font-medium mb-1">Status</div>
                <div className="font-semibold text-slate-900">{project.status}</div>
             </div>
             <div className="p-4">
                <div className="text-slate-500 font-medium mb-1">Workspace</div>
                <div className="font-semibold text-slate-900">{project.workspace.name}</div>
             </div>
             <div className="p-4">
                <div className="text-slate-500 font-medium mb-1">Created</div>
                <div className="font-semibold text-slate-900">{new Date(project.createdAt).toLocaleDateString()}</div>
             </div>
          </div>
       </div>

       <div className="mb-6 flex justify-between items-end">
          <h2 className="text-xl font-bold text-slate-900">Deliverables</h2>
          <div className="text-sm text-slate-500 font-medium">
             {project.deliverables.filter(d => d.approvedAt).length} of {project.deliverables.length} Approved
          </div>
       </div>

       <div className="space-y-4">
          {project.deliverables.map(del => (
             <div key={del.id} className="bg-white border rounded-xl p-6 shadow-sm flex items-start gap-6">
                <div className="flex-1">
                   <div className="flex items-center gap-3 mb-2">
                       <h3 className="text-lg font-bold text-slate-900">{del.title}</h3>
                       {del.approvedAt ? (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700">APPROVED</span>
                       ) : (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-100 text-yellow-700">AWAITING REVIEW</span>
                       )}
                   </div>
                   <p className="text-slate-500 text-sm mb-4 uppercase tracking-wider font-semibold">{del.type}</p>
                   <div className="flex flex-wrap gap-4 mb-4">
                     {del.fileUrl && (
                        <a href={del.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline text-sm font-medium">
                           <span className="text-lg leading-none">&darr;</span> Download Attached File
                        </a>
                     )}
                     {del.linkUrl && (
                        <a href={del.linkUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-slate-700 hover:text-slate-900 hover:underline text-sm font-medium">
                           <span className="text-lg leading-none">&rarr;</span> View External Link
                        </a>
                     )}
                   </div>
                </div>
                <div className="flex gap-2">
                   <Link href={`/projects/${project.id}/deliverables/${del.id}/edit`} className="text-slate-600 hover:text-slate-900 border px-4 py-2 rounded-lg text-sm font-medium transition inline-block">
                      Edit
                   </Link>
                </div>
             </div>
          ))}
          {project.deliverables.length === 0 && (
             <div className="p-12 text-center bg-white border border-dashed rounded-xl text-slate-500">
                <div className="mb-2">No deliverables yet.</div>
                <p className="text-sm opacity-80">Add deliverables to share files or updates with your client.</p>
             </div>
          )}
       </div>
    </div>
  );
}
