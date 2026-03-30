import { getWorkspaceContext } from "@/lib/workspace";

export default async function ClientDocumentsPage() {
  const { db } = await getWorkspaceContext();
  if (!db) return null;

  const deliverables = await db.deliverable.findMany({
    orderBy: { createdAt: 'desc' },
    include: { project: { select: { name: true } } }
  });

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Files & Deliverables</h2>
      <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 shadow-sm rounded-xl overflow-hidden">
         <div className="grid grid-cols-5 font-medium text-slate-500 dark:text-slate-400 text-sm p-4 border-b dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
            <div className="col-span-2">Deliverable Name</div>
            <div>Project</div>
            <div>Status</div>
            <div className="text-right">Action</div>
         </div>
         <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {deliverables.map(d => (
              <div key={d.id} className="grid grid-cols-5 p-4 items-center hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">
                 <div className="col-span-2 font-medium text-slate-900 dark:text-slate-100 pr-4">
                   {d.title}
                   <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{d.type}</div>
                 </div>
                 <div className="text-sm text-slate-600 dark:text-slate-400 truncate pr-4">
                   {d.project.name}
                 </div>
                 <div>
                    {d.approvedAt ? (
                      <span className="px-2 py-1 text-xs rounded-full font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">APPROVED</span>
                    ) : (
                      <span className="px-2 py-1 text-xs rounded-full font-medium bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400">AWAITING REVIEW</span>
                    )}
                 </div>
                 <div className="text-right">
                    {d.fileUrl || d.linkUrl ? (
                      <a href={d.fileUrl || d.linkUrl || "#"} target="_blank" rel="noreferrer" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-medium hover:underline">
                        View File
                      </a>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500 text-sm italic">No link</span>
                    )}
                 </div>
              </div>
            ))}
            {deliverables.length === 0 && (
               <div className="p-8 text-center text-slate-500 dark:text-slate-400 col-span-5 w-full">No deliverables have been uploaded yet.</div>
            )}
         </div>
      </div>
    </div>
  );
}
