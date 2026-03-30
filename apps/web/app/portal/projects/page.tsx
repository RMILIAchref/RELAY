import { getWorkspaceContext } from "@/lib/workspace";
import Link from "next/link";

export default async function ClientProjectsPage() {
  const { db } = await getWorkspaceContext();
  if (!db) return null;

  const projects = await db.project.findMany({
    orderBy: { createdAt: 'desc' },
    include: { deliverables: true }
  });

  return (
    <div className="w-full">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-800 dark:text-white mb-6 px-1">My Projects</h2>
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
         <div className="grid grid-cols-4 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <div className="col-span-2">Project Name</div>
            <div>Status</div>
            <div>Deliverables</div>
         </div>
         <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {projects.map(p => (
              <Link href={`/portal/projects/${p.id}`} key={p.id} className="grid grid-cols-4 p-5 items-center hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-colors duration-200 cursor-pointer group">
                 <div className="col-span-2 font-medium text-slate-800 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate pr-4">{p.name}</div>
                 <div>
                    <span className={`px-2.5 py-1 text-xs rounded-full font-medium border ${
                        p.status === 'COMPLETED' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' :
                        p.status === 'ACTIVE' || p.status === 'in_progress' ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20' :
                        'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}>
                      {p.status.replace('_', ' ').toUpperCase()}
                    </span>
                 </div>
                 <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                    {p.deliverables.filter(d => d.approvedAt).length} <span className="text-slate-400 dark:text-slate-500 font-normal">/ {p.deliverables.length} Approved</span>
                 </div>
              </Link>
            ))}
            {projects.length === 0 && (
               <div className="p-12 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center justify-center">
                  <svg className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                  You don&apos;t have any projects yet.
               </div>
            )}
         </div>
      </div>
    </div>
  );
}
