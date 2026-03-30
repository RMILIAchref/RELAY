import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

export default async function EditProjectPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const project = await adminPrisma.project.findUnique({
    where: {
      id: params.id,
      workspace: { agencyId } // Security check
    }
  });

  if (!project) return notFound();

  async function updateProject(formData: FormData) {
    "use server";
    
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const status = formData.get("status") as string;

    if (!name || !status) return;

    await adminPrisma.project.update({
      where: { id: params.id },
      data: {
        name,
        description: description || null,
        status,
      }
    });

    redirect(`/projects/${params.id}`);
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href={`/projects/${project.id}`} className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-2 inline-block">
          &larr; Back to Project Details
        </Link>
        <h2 className="text-2xl font-bold text-slate-900">Edit Project</h2>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <form action={updateProject} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
              Project Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              defaultValue={project.name}
              required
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
              defaultValue={project.description || ""}
              rows={3}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
            />
          </div>

          <div>
             <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1">
               Status
             </label>
             <select
               id="status"
               name="status"
               defaultValue={project.status}
               required
               className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
             >
               <option value="ACTIVE">Active</option>
               <option value="COMPLETED">Completed</option>
               <option value="ON_HOLD">On Hold</option>
             </select>
          </div>

          <div className="pt-4 border-t flex justify-end gap-3">
            <Link 
              href={`/projects/${project.id}`}
              className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
