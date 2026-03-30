import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

export default async function EditDeliverablePage({ params }: { params: { id: string, deliverableId: string } }) {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const deliverable = await adminPrisma.deliverable.findUnique({
    where: { 
      id: params.deliverableId,
      project: { id: params.id, workspace: { agencyId } } // Security check
    }
  });

  if (!deliverable) return notFound();

  async function updateDeliverable(formData: FormData) {
    "use server";
    
    const title = formData.get("title") as string;
    const type = formData.get("type") as string;
    const fileUrl = formData.get("fileUrl") as string;
    const linkUrl = formData.get("linkUrl") as string;

    if (!title || !type) return;

    await adminPrisma.deliverable.update({
      where: { id: params.deliverableId },
      data: {
        title,
        type,
        fileUrl: fileUrl || null,
        linkUrl: linkUrl || null,
      }
    });

    redirect(`/projects/${params.id}`);
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href={`/projects/${params.id}`} className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-2 inline-block">
          &larr; Back to Project
        </Link>
        <h2 className="text-2xl font-bold text-slate-900">Edit Deliverable</h2>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <form action={updateDeliverable} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
              Deliverable Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              defaultValue={deliverable.title}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
             <label htmlFor="type" className="block text-sm font-medium text-slate-700 mb-1">
               Asset Type
             </label>
             <select
               id="type"
               name="type"
               defaultValue={deliverable.type}
               required
               className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
             >
               <option value="DESIGN">Design Asset</option>
               <option value="DOCUMENT">Document / Pitch</option>
               <option value="CODE">Code Release</option>
               <option value="OTHER">Other</option>
             </select>
          </div>

          <div>
            <label htmlFor="linkUrl" className="block text-sm font-medium text-slate-700 mb-1">
              External Link URL
            </label>
            <input
              type="url"
              id="linkUrl"
              name="linkUrl"
              defaultValue={deliverable.linkUrl || ""}
              placeholder="https://..."
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 mb-4"
            />
            
            <label htmlFor="fileUrl" className="block text-sm font-medium text-slate-700 mb-1">
              Direct File CDN URL
            </label>
            <input
              type="url"
              id="fileUrl"
              name="fileUrl"
              defaultValue={deliverable.fileUrl || ""}
              placeholder="https://utfs.io/..."
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="pt-4 border-t flex justify-end gap-3">
            <Link 
              href={`/projects/${params.id}`}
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
