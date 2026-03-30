import { getWorkspaceContext } from "@/lib/workspace";
import { notFound } from "next/navigation";

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const { db } = await getWorkspaceContext();
  if (!db) return null;

  const project = await db.project.findUnique({
    where: { id: params.id },
    include: { deliverables: { orderBy: { createdAt: 'desc' } } }
  });

  if (!project) return notFound();

  return (
    <div className="max-w-5xl mx-auto pb-24">
       <div className="mb-8">
          <div className="text-sm font-medium text-primary-600 dark:text-primary-400 mb-2">\u2190 Back to Projects</div>
          <h1 className="text-3xl font-bold mb-2 text-slate-900 dark:text-white">{project.name}</h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl">{project.description}</p>
       </div>

       <div className="mb-6 border-b dark:border-slate-800 pb-4 mt-12 flex justify-between items-end">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Deliverables to Review</h2>
          <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
             {project.deliverables.filter(d => d.approvedAt).length} of {project.deliverables.length} Approved
          </div>
       </div>

        <div className="space-y-4">
          {project.deliverables.map(del => (
             <div key={del.id} className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6 shadow-sm flex items-start gap-6">
                <div className="flex-1">
                   <div className="flex items-center gap-3 mb-2">
                       <h3 className="text-lg font-bold text-slate-900 dark:text-white">{del.title}</h3>
                       {del.approvedAt ? (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">APPROVED</span>
                       ) : (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400">AWAITING REVIEW</span>
                       )}
                   </div>
                   <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 uppercase tracking-wider">{del.type}</p>
                   <div className="flex flex-wrap gap-4 mb-4">
                     {del.fileUrl && (
                        <a href={del.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline text-sm font-medium">
                           <span className="text-lg leading-none">&darr;</span> Download Attached File
                        </a>
                     )}
                     {del.linkUrl && (
                        <a href={del.linkUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 hover:underline text-sm font-medium">
                           <span className="text-lg leading-none">&rarr;</span> View External Link
                        </a>
                     )}
                   </div>
                </div>
                {!del.approvedAt && (
                   <form action={`/api/deliverables/${del.id}/approve`} method="POST">
                      <button className="bg-primary-600 hover:opacity-90 transition text-white px-6 py-2 rounded-lg font-medium shadow-sm">
                         Approve
                      </button>
                   </form>
                )}
             </div>
          ))}
          {project.deliverables.length === 0 && (
             <div className="p-12 text-center bg-white dark:bg-slate-900 border border-dashed dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400">
                Your agency hasn&apos;t uploaded any deliverables yet.
             </div>
          )}
       </div>
    </div>
  );
}
