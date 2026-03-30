import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import Link from "next/link";

export default async function AdminProjectsPage() {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const projects = await adminPrisma.project.findMany({
    where: { workspace: { agencyId: agencyId } },
    include: { workspace: true, deliverables: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold dark:text-white">All Projects</h2>
        <Link href="/projects/new" className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 rounded text-sm hover:bg-slate-800 dark:hover:bg-white font-medium">
          + New Project
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {projects.map(project => (
            <Link href={`/projects/${project.id}`} key={project.id} className="block group">
              <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6 shadow-sm hover:shadow-md transition">
                 <div className="flex justify-between items-start mb-4">
                    <h3 className="font-semibold text-lg text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition truncate">{project.name}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        project.status === 'COMPLETED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        project.status === 'ACTIVE' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                      {project.status}
                    </span>
                 </div>
                 <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">{project.description || 'No description provided.'}</p>
                 <div className="flex justify-between items-center text-sm border-t dark:border-slate-800 pt-4 mt-auto">
                    <span className="text-slate-500 dark:text-slate-400">{project.workspace.name}</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{project.deliverables.length} deliverables</span>
                 </div>
              </div>
            </Link>
         ))}
         
         {projects.length === 0 && (
            <div className="col-span-full text-center py-12 bg-white dark:bg-slate-900 border dark:border-slate-800 border-dashed rounded-xl">
               <div className="text-slate-500 dark:text-slate-400 mb-2">No active projects</div>
               <p className="text-sm text-slate-400 dark:text-slate-500">Create a project for your clients to start delivering value.</p>
            </div>
         )}
      </div>
    </div>
  );
}
