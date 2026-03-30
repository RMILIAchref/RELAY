import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function NewWorkspacePage() {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  async function createWorkspace(formData: FormData) {
    "use server";
    
    const name = formData.get("name") as string;
    const slug = formData.get("slug") as string;
    const primaryColor = formData.get("primaryColor") as string;
    const logoUrl = formData.get("logoUrl") as string;

    if (!name || !slug || !agencyId) return;

    await adminPrisma.workspace.create({
      data: {
        name,
        slug,
        primaryColor: primaryColor || "#2563EB",
        logoUrl: logoUrl || null,
        agencyId,
      }
    });

    redirect("/workspaces");
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href="/workspaces" className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-2 inline-block">
          &larr; Back to Workspaces
        </Link>
        <h2 className="text-2xl font-bold text-slate-900">Create Workspace</h2>
        <p className="text-slate-500 mt-1">Add a new workspace to manage a client&apos;s projects and deliverables.</p>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <form action={createWorkspace} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
              Workspace Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              placeholder="e.g. Acme Corp"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-slate-700 mb-1">
              URL Slug
            </label>
            <div className="flex border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-slate-900">
              <span className="bg-slate-50 border-r px-4 py-2 text-slate-500 text-sm select-none flex items-center">
                app.relay.app/portal/
              </span>
              <input
                type="text"
                id="slug"
                name="slug"
                required
                placeholder="acme-corp"
                className="flex-1 px-4 py-2 focus:outline-none"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">This is how your client will access their portal.</p>
          </div>

          <div>
            <label htmlFor="logoUrl" className="block text-sm font-medium text-slate-700 mb-1">
              Logo URL (Optional)
            </label>
            <input
              type="url"
              id="logoUrl"
              name="logoUrl"
              placeholder="https://example.com/logo.png"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
            <label htmlFor="primaryColor" className="block text-sm font-medium text-slate-700 mb-1">
              Brand Primary Color (Optional)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                id="primaryColor"
                name="primaryColor"
                defaultValue="#2563EB"
                className="w-10 h-10 p-1 border rounded-lg cursor-pointer"
              />
              <span className="text-sm text-slate-500">Used for client portal branding</span>
            </div>
          </div>

          <div className="pt-4 border-t flex justify-end gap-3">
            <Link 
              href="/workspaces"
              className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition"
            >
              Create Workspace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
