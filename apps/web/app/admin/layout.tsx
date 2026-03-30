import { redirect } from "next/navigation";
import { getWorkspaceContext } from "@/lib/workspace";
import { auth } from "@/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { RelayLogoSidebar } from "@/components/relay-logo";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const { portalType } = await getWorkspaceContext();
  
  if (portalType !== "admin") {
      redirect("/");
  }

  const memberships = (session.user as any)?.memberships || [];
  const agencyId = memberships[0]?.agencyId;
  
  if (!agencyId) {
    redirect("/onboarding");
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative selection:bg-blue-200 selection:text-blue-900 dark:selection:bg-blue-900 dark:selection:text-blue-200 transition-colors">
      <aside className="w-72 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-r border-slate-200 dark:border-slate-800 shadow-[4px_0_24px_rgba(0,0,0,0.05)] flex flex-col z-10 transition-colors">
          <div className="p-8 flex items-center min-h-[5rem]">
             <RelayLogoSidebar />
          </div>
          <nav className="flex-1 space-y-1 mt-4 px-4 font-medium text-sm flex flex-col">
             <a href="/admin/dashboard" className="flex items-center gap-3 py-2.5 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white transition-all duration-200">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                Dashboard
             </a>
             <a href="/admin/workspaces" className="flex items-center gap-3 py-2.5 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white transition-all duration-200">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                Workspaces
             </a>
             <a href="/admin/projects" className="flex items-center gap-3 py-2.5 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white transition-all duration-200">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                Projects
             </a>
             <a href="/admin/clients" className="flex items-center gap-3 py-2.5 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white transition-all duration-200">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                Clients
             </a>
             
             <div className="flex-1"></div>

             <a href="/admin/settings" className="flex items-center gap-3 py-2.5 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white transition-all duration-200 text-slate-500 dark:text-slate-400 font-medium mt-4">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Settings
             </a>
          </nav>
          <div className="p-4 mt-auto">
             <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl p-4 flex items-center gap-3 transition-colors">
               <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700/50 rounded-full flex items-center justify-center flex-shrink-0 transition-colors">
                  <span className="text-slate-600 dark:text-white text-xs font-bold">{session.user?.email?.[0].toUpperCase()}</span>
               </div>
               <div className="text-xs text-slate-500 dark:text-slate-400 truncate w-full">
                  <div className="font-medium text-slate-700 dark:text-slate-300">Signed in as</div>
                  <div className="truncate">{session.user?.email}</div>
               </div>
             </div>
          </div>
      </aside>
      <main className="flex-1 overflow-auto flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
        <header className="h-[5rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800 flex items-center px-10 justify-between sticky top-0 z-20 transition-colors">
           <h1 className="text-xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">Agency Overview</h1>
           <div className="flex items-center gap-4">
              <ThemeToggle />
           </div>
        </header>
        <div className="p-10 flex-1 max-w-7xl mx-auto w-full">
           {children}
        </div>
      </main>
    </div>
  );
}
