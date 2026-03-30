import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import WorkspaceSettingsForm from "./WorkspaceSettingsForm";

export default async function WorkspaceSettingsPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const workspace = await adminPrisma.workspace.findUnique({
    where: { id: params.id, agencyId },
  });

  if (!workspace) return notFound();

  async function updateWorkspace(formData: FormData) {
    "use server";
    
    const name = formData.get("name") as string;
    const slug = formData.get("slug") as string;
    const primaryColor = formData.get("primaryColor") as string;
    const logoUrl = formData.get("logoUrl") as string;

    if (!name || !slug) return;

    await adminPrisma.workspace.update({
      where: { id: params.id, agencyId }, // ensure agency matches
      data: {
        name,
        slug,
        primaryColor: primaryColor || "#2563EB",
        logoUrl: logoUrl || null,
      }
    });

    redirect(`/admin/workspaces/${params.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href={`/admin/workspaces/${params.id}`} className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 mb-2 inline-block">
          &larr; Back to Workspace
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Workspace Settings</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage portal branding and settings for {workspace.name}.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <WorkspaceSettingsForm workspace={workspace} updateWorkspace={updateWorkspace} />
      </div>
    </div>
  );
}
