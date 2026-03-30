import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { formatDistanceToNow } from "date-fns";
import { redirect } from "next/navigation";

export default async function ActivityLogsPage() {
  const session = await auth();
  const agencyId = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships?.[0]?.agencyId;

  if (!agencyId) return redirect("/login");

  const logs = await adminPrisma.activityLog.findMany({
    where: { workspace: { agencyId: agencyId } },
    orderBy: { createdAt: "desc" },
    include: {
      workspace: { select: { name: true } },
    },
    take: 100,
  });

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 border-b pb-4 border-slate-200">Agency Activity Logs</h1>
        <p className="text-slate-500 mt-2">A chronological feed of everything happening across your client portals.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No activity has been recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {logs.map((log) => {
              // Determine icon and color based on actor/event
              const isClient = log.actorType === "client";
              const isEmailOpen = log.action.toLowerCase().includes("accessed the portal via magic link");
              const isApproval = log.action.toLowerCase().includes("approved");
              
              const iconClass = isApproval 
                ? "bg-green-100 text-green-700" 
                : isEmailOpen 
                ? "bg-purple-100 text-purple-700" 
                : isClient 
                ? "bg-blue-100 text-blue-700"
                : "bg-slate-100 text-slate-700";

              return (
                <li key={log.id} className="p-4 hover:bg-slate-50 transition flex items-start gap-4">
                  <div className={`mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${iconClass}`}>
                    {isApproval ? "✓" : isEmailOpen ? "✉" : isClient ? "C" : "A"}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {log.action}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      <span className="font-semibold text-slate-700">{log.workspace.name}</span> &bull; {log.actorType.toUpperCase()}
                    </p>
                  </div>
                  <div className="text-xs text-slate-400 whitespace-nowrap mt-1">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
