import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { notFound } from "next/navigation";
import EmailSettingsForm from "./EmailSettingsForm";

export default async function AdminSettingsPage() {
  const session = await auth();
  const agencyId = (session?.user as any)?.memberships?.[0]?.agencyId;
  
  if (!agencyId) return <div>Invalid Session</div>;

  const agency = await adminPrisma.agency.findUnique({
    where: { id: agencyId }
  });

  if (!agency) return notFound();

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Agency Settings</h2>
        <p className="text-slate-600 dark:text-slate-400">Manage your organization&apos;s core configuration and integrations.</p>
      </div>

      <div className="space-y-8 max-w-4xl">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
            <div>
               <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Activity Logs</h3>
               <p className="text-slate-500 dark:text-slate-400 text-sm">View a complete audit trail of user actions, logins, and system events.</p>
            </div>
            <a href="/admin/logs" className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 px-5 py-2.5 rounded-xl font-medium transition-colors text-sm whitespace-nowrap inline-flex items-center gap-2">
               View Logs <span aria-hidden="true">&rarr;</span>
            </a>
        </div>

        <EmailSettingsForm agency={agency} />
        
        {/* Placeholder for future settings blocks (Billing, Team, etc.) */}
        <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6 shadow-sm max-w-2xl opacity-50 select-none">
           <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Billing & Subscription</h3>
           <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">Manage your subscription plan and payment methods.</p>
           <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Coming Soon</div>
        </div>
      </div>
    </div>
  );
}
