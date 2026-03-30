import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { WorkspaceChat } from "@/components/WorkspaceChat";

export default async function AdminWorkspaceDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;
  const userId = session?.user?.id;

  if (!agencyId || !userId) return <div>Invalid Session</div>;

  const workspace = await adminPrisma.workspace.findUnique({
    where: { id: params.id, agencyId },
    include: { clients: true, projects: true }
  });

  if (!workspace) return notFound();

  return (
    <div className="max-w-5xl mx-auto">
       <div className="mb-6">
          <Link href="/workspaces" className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-4 inline-block">
             &larr; Back to Workspaces
          </Link>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-xl flex-shrink-0 shadow-sm" style={{ backgroundColor: workspace.primaryColor }} />
               <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white leading-tight">{workspace.name}</h1>
                  <p className="text-slate-500 dark:text-slate-400 font-mono text-sm">{workspace.customDomain || `${workspace.slug}.relay.app`}</p>
               </div>
            </div>
            <Link 
              href={`/workspaces/${workspace.id}/settings`}
              className="px-4 py-2 border dark:border-slate-700 rounded-xl text-sm font-medium bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 transition shadow-sm"
            >
               Settings
            </Link>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
          <div className="lg:col-span-2">
             <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Client Communications</h2>
                <div className="flex items-center gap-2">
                   <span className="flex h-3 w-3 relative">
                     <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                     <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                   </span>
                   <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Chat Active</span>
                </div>
             </div>
             
             {/* Integrated Workspace Chat Component */}
             <WorkspaceChat 
                workspaceId={workspace.id} 
                currentUserId={userId} 
                currentUserType="admin" 
             />
          </div>

          <div className="space-y-6">
             <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Workspace Clients</h3>
                <div className="space-y-3">
                   {workspace.clients.map(c => (
                      <div key={c.id} className="flex justify-between items-center text-sm">
                         <span className="font-medium text-slate-700 dark:text-slate-200">{c.name}</span>
                         <span className="text-slate-400 dark:text-slate-500 truncate ml-4">{c.email}</span>
                      </div>
                   ))}
                   {workspace.clients.length === 0 && (
                      <div className="text-sm text-slate-500 italic">No clients assigned yet.</div>
                   )}
                </div>
             </div>

             <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Active Projects</h3>
                <div className="space-y-3">
                   {workspace.projects.map(p => (
                      <div key={p.id} className="text-sm">
                         <Link href={`/projects/${p.id}`} className="font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition">
                           {p.name}
                         </Link>
                         <div className="text-xs text-slate-400 mt-0.5">{p.status}</div>
                      </div>
                   ))}
                   {workspace.projects.length === 0 && (
                      <div className="text-sm text-slate-500 italic">No active projects.</div>
                   )}
                </div>
             </div>
          </div>
       </div>
    </div>
  );
}
