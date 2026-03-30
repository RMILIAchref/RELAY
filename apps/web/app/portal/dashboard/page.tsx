import { getWorkspaceContext } from "@/lib/workspace";
import Link from "next/link";

export default async function ClientDashboardPage() {
  const { db } = await getWorkspaceContext();
  if (!db) return null;

  const projects = await db.project.findMany({
    take: 3,
    orderBy: { createdAt: 'desc' },
    include: { deliverables: true }
  });

  const recentActivity = await db.activityLog.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="flex flex-col gap-8 w-full">
      <div className="relative overflow-hidden rounded-[2rem] p-10 text-white shadow-xl">
         <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-primary-800 opacity-95"></div>
         {/* Decorative blob */}
         <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
         <div className="relative z-10">
            <h2 className="text-3xl lg:text-4xl font-bold mb-3 tracking-tight text-white/95">Welcome to your Portal</h2>
            <p className="text-primary-50 text-lg max-w-xl leading-relaxed">Track your projects, approve deliverables, and communicate directly with your agency team in one place.</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
           <div className="flex items-center justify-between px-1">
              <h3 className="text-xl font-semibold tracking-tight text-slate-800 dark:text-white">Active Projects</h3>
              <Link href="/portal/projects" className="text-primary-600 dark:text-primary-400 font-medium text-sm hover:text-primary-700 dark:hover:text-primary-300 hover:underline">View all</Link>
           </div>
           <div className="space-y-4">
             {projects.map(p => (
               <Link href={`/portal/projects/${p.id}`} key={p.id} className="block p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300 group cursor-pointer">
                  <div className="font-semibold text-lg text-slate-800 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{p.name}</div>
                  <div className="text-slate-500 dark:text-slate-400 text-sm mt-1">{p.deliverables.length} Deliverables tracked</div>
               </Link>
             ))}
             {projects.length === 0 && (
                <div className="p-10 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-slate-500 dark:text-slate-400 flex flex-col items-center justify-center min-h-[160px]">
                   <svg className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>
                   You have no active projects right now.
                </div>
             )}
           </div>
        </div>
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 self-start shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col h-full min-h-[300px]">
           <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">Activity Log</h3>
           <div className="space-y-4">
              {recentActivity.map(act => (
                <div key={act.id} className="text-sm">
                   <div className="font-medium text-slate-800 dark:text-slate-200">{act.action}</div>
                   <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{new Date(act.createdAt).toLocaleString()}</div>
                </div>
              ))}
              {recentActivity.length === 0 && (
                 <div className="text-sm text-slate-500 dark:text-slate-400 italic py-4">No recent activity.</div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
