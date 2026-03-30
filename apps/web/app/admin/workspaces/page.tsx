import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import Link from "next/link";

export default async function AdminWorkspacesPage() {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const workspaces = await adminPrisma.workspace.findMany({
    where: { agencyId },
    include: { _count: { select: { clients: true, projects: true } } },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
           <h2 className="text-2xl font-semibold tracking-tight text-slate-800 dark:text-white">Workspaces</h2>
           <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage client portals, branding, and active projects.</p>
        </div>
        <Link href="/admin/workspaces/new" className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-5 py-2.5 rounded-xl font-medium hover:bg-slate-800 dark:hover:bg-white transition-all shadow-[0_2px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.15)] flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          New Workspace
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workspaces.map(ws => (
          <Link href={`/admin/workspaces/${ws.id}`} key={ws.id} className="group bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 relative overflow-hidden flex flex-col">
            <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: ws.primaryColor }}></div>
            <div className="flex items-center gap-4 mb-5">
              <div
                className="w-12 h-12 rounded-xl flex-shrink-0 shadow-sm border border-slate-100/50 dark:border-white/10"
                style={{ backgroundColor: ws.primaryColor }}
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-lg text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition truncate">{ws.name}</div>
                <div className="text-xs text-slate-400 dark:text-slate-500 font-mono truncate">{ws.slug}</div>
              </div>
            </div>
            
            <div className="flex gap-6 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 mt-auto pt-4 relative">
              <div className="flex items-center gap-2">
                 <svg className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                 <span className="font-medium text-slate-700 dark:text-slate-300">{ws._count.clients}</span> <span className="opacity-75">clients</span>
              </div>
              <div className="flex items-center gap-2">
                 <svg className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                 <span className="font-medium text-slate-700 dark:text-slate-300">{ws._count.projects}</span> <span className="opacity-75">projects</span>
              </div>
            </div>
          </Link>
        ))}
        {workspaces.length === 0 && (
          <div className="col-span-full py-16 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center">
            <svg className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            <p className="font-medium text-slate-700 dark:text-slate-300 mb-1">No workspaces yet</p>
            <p className="text-sm">Create one to get started bringing clients onboard.</p>
          </div>
        )}
      </div>
    </div>
  );
}
