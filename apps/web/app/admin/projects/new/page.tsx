import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function NewProjectPage() {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const workspaces = await adminPrisma.workspace.findMany({
    where: { agencyId },
    select: { id: true, name: true }
  });

  async function createProject(formData: FormData) {
    "use server";
    
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const workspaceId = formData.get("workspaceId") as string;

    if (!name || !workspaceId) return;

    await adminPrisma.project.create({
      data: {
        name,
        description: description || null,
        workspaceId,
        status: "ACTIVE"
      }
    });

    redirect("/projects");
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href="/projects" className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-2 inline-block">
          &larr; Back to Projects
        </Link>
        <h2 className="text-2xl font-bold text-slate-900">Create Project</h2>
        <p className="text-slate-500 mt-1">Start a new project for one of your workspaces.</p>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <form action={createProject} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
              Project Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              placeholder="e.g. Website Redesign"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
              Description (Optional)
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="Briefly describe the goals of this project..."
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
            />
          </div>

          <div>
             <label htmlFor="workspaceId" className="block text-sm font-medium text-slate-700 mb-1">
               Assign to Workspace
             </label>
             {workspaces.length === 0 ? (
                <div className="p-3 bg-amber-50 rounded border border-amber-200 text-sm text-amber-800">
                   You must <Link href="/workspaces/new" className="font-bold underline">create a workspace</Link> before starting a project.
                </div>
             ) : (
                <select
                  id="workspaceId"
                  name="workspaceId"
                  required
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
                >
                  <option value="">Select a workspace...</option>
                  {workspaces.map(ws => (
                    <option key={ws.id} value={ws.id}>{ws.name}</option>
                  ))}
                </select>
             )}
          </div>

          <div className="pt-4 border-t flex justify-end gap-3">
            <Link 
              href="/projects"
              className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={workspaces.length === 0}
              className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition disabled:opacity-50"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
