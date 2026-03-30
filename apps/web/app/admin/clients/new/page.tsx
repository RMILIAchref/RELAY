import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { sendRelayEmail } from "@/lib/email";

export default async function NewClientPage() {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  // Fetch workspaces for the dropdown
  const workspaces = await adminPrisma.workspace.findMany({
    where: { agencyId },
    select: { id: true, name: true }
  });

  async function createClient(formData: FormData) {
    "use server";
    
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const company = formData.get("company") as string;
    const workspaceId = formData.get("workspaceId") as string;

    if (!name || !email || !workspaceId) return;

    await adminPrisma.client.create({
      data: {
        name,
        email,
        company: company || null,
        workspaceId,
      }
    });

    const workspace = await adminPrisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { slug: true, customDomain: true, name: true, agency: { select: { slug: true } } }
    });

    const isDev = process.env.NODE_ENV !== "production";
    const baseDomain = isDev ? "localhost:3000" : "relay.app";
    const protocol = isDev ? "http://" : "https://";

    const portalBaseUrl = workspace?.customDomain 
      ? `https://${workspace.customDomain}`
      : `${protocol}${workspace?.slug}.${workspace?.agency?.slug}.${baseDomain}`;

    const portalLoginUrl = `${portalBaseUrl}/login`;

    await sendRelayEmail({
      agencyId: agencyId as string,
      to: email,
      subject: `You've been invited to ${workspace?.name || 'a new workspace'}!`,
      html: `
        <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto;">
          <h2>Hello ${name},</h2>
          <p>You have been invited to your new client portal on Relay.</p>
          <a href="${portalLoginUrl}" style="display:inline-block;background:#000;color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">
            Go to Portal
          </a>
        </div>
      `
    });

    redirect("/clients");
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href="/clients" className="text-sm font-medium text-slate-500 hover:text-slate-800 mb-2 inline-block">
          &larr; Back to Clients
        </Link>
        <h2 className="text-2xl font-bold text-slate-900">Invite Client</h2>
        <p className="text-slate-500 mt-1">Add a new client and assign them to a workspace.</p>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <form action={createClient} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
             <div>
               <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
                 Full Name
               </label>
               <input
                 type="text"
                 id="name"
                 name="name"
                 required
                 placeholder="e.g. John Doe"
                 className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
               />
             </div>

             <div>
               <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                 Email Address
               </label>
               <input
                 type="email"
                 id="email"
                 name="email"
                 required
                 placeholder="john@example.com"
                 className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
               />
             </div>
          </div>

          <div>
             <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1">
               Company Name (Optional)
             </label>
             <input
               type="text"
               id="company"
               name="company"
               placeholder="e.g. Example Inc."
               className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
             />
          </div>

          <div>
             <label htmlFor="workspaceId" className="block text-sm font-medium text-slate-700 mb-1">
               Assign to Workspace
             </label>
             {workspaces.length === 0 ? (
                <div className="p-3 bg-amber-50 rounded border border-amber-200 text-sm text-amber-800">
                   You must <Link href="/workspaces/new" className="font-bold underline">create a workspace</Link> before you can invite clients.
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
              href="/clients"
              className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={workspaces.length === 0}
              className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition disabled:opacity-50"
            >
              Invite Client
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
