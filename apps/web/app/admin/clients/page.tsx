import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import Link from "next/link";
import { revalidatePath } from "next/cache";

export default async function AdminClientsPage() {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return <div>Invalid Session</div>;

  const clients = await adminPrisma.client.findMany({
    where: { workspace: { agencyId: agencyId } },
    include: { workspace: true }
  });

  async function deleteClient(formData: FormData) {
    "use server";
    const clientId = formData.get("clientId") as string;
    
    // Ensure the client being deleted actually belongs to this agency
    await adminPrisma.client.deleteMany({
      where: {
        id: clientId,
        workspace: { agencyId: agencyId }
      }
    });

    revalidatePath("/clients");
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold dark:text-white">Clients Directory</h2>
        <Link href="/clients/new" className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 rounded text-sm hover:bg-slate-800 dark:hover:bg-white font-medium">
          + Invite Client
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-slate-800/50 border-b dark:border-slate-800/50">
            <tr>
              <th className="px-6 py-3 font-medium text-gray-500 dark:text-slate-400">Name</th>
              <th className="px-6 py-3 font-medium text-gray-500 dark:text-slate-400">Email</th>
              <th className="px-6 py-3 font-medium text-gray-500 dark:text-slate-400">Workspace</th>
              <th className="px-6 py-3 font-medium text-gray-500 dark:text-slate-400">Joined</th>
              <th className="px-6 py-3 font-medium text-gray-500 dark:text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-slate-800/50">
            {clients.map(client => (
              <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/20">
                <td className="px-6 py-4 font-medium dark:text-slate-200">{client.name}</td>
                <td className="px-6 py-4 text-gray-500 dark:text-slate-400">{client.email}</td>
                <td className="px-6 py-4 dark:text-slate-300">{client.workspace.name}</td>
                <td className="px-6 py-4 text-gray-500 dark:text-slate-400">
                  {new Date(client.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <form action={deleteClient}>
                    <input type="hidden" name="clientId" value={client.id} />
                    <button type="submit" className="text-red-500 hover:text-red-700 font-medium">
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
               <tr>
                 <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No clients found. Invite one to get started.</td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
