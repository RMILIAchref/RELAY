import { redirect } from "next/navigation";
import { getWorkspaceContext } from "@/lib/workspace";
import { auth } from "@/auth";
import { FloatingClientChat } from "@/components/FloatingClientChat";
import { getThemeVariables } from "@/lib/colors";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session || !session.user?.id) {
    redirect("/login");
  }

  const { db, workspaceId, portalType } = await getWorkspaceContext();
  
  if (portalType !== "client" || !workspaceId || !db) {
      redirect("/");
  }

  const workspace = await db.workspace.findUnique({
    where: { id: workspaceId },
    include: { agency: true }
  });

  const themeStyles = getThemeVariables(workspace?.primaryColor || "#2563EB") as React.CSSProperties;

  return (
    <div className="flex h-screen bg-[#FAFAFA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative selection:bg-primary-200 selection:text-primary-900" style={themeStyles}>
      <aside className="w-72 bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800 shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-10">
          <div className="p-8 flex items-center min-h-[5rem]">
             {workspace?.logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={workspace.logoUrl} alt={workspace.name || "Logo"} className="max-h-12 w-auto object-contain" />
             ) : (
                <div className="font-bold text-2xl tracking-tighter text-primary-600 truncate">
                   {workspace?.name}
                </div>
             )}
          </div>
          <nav className="flex-1 space-y-1 mt-4 px-4 font-medium text-sm">
             <a href="/portal/dashboard" className="flex items-center gap-3 py-2.5 px-4 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-all duration-200 cursor-pointer">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                Portal Overview
             </a>
             <a href="/portal/projects" className="flex items-center gap-3 py-2.5 px-4 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-all duration-200 cursor-pointer">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                My Projects
             </a>
             <a href="/portal/documents" className="flex items-center gap-3 py-2.5 px-4 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-all duration-200 cursor-pointer">
                <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" /></svg>
                Files & Deliverables
             </a>
          </nav>
      </aside>
      <main className="flex-1 overflow-auto flex flex-col bg-[#FAFAFA] dark:bg-slate-950">
        <header className="h-[5rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800 flex items-center px-10 justify-between sticky top-0 z-20">
           <h1 className="text-xl font-semibold tracking-tight text-slate-800 dark:text-white">Dashboard</h1>
           <div className="flex items-center gap-4">
              <ThemeToggle />
              <div className="text-sm font-medium text-slate-500 dark:text-slate-300 bg-white dark:bg-slate-800 px-4 py-1.5 rounded-full border border-slate-200/60 dark:border-slate-700 shadow-sm">
                 {session.user?.email}
              </div>
           </div>
        </header>
        <div className="p-10 flex-1 max-w-7xl mx-auto w-full">
           {children}
        </div>
      </main>

      {/* Global Floating Chat Injector */}
      <FloatingClientChat 
        workspaceId={workspaceId} 
        currentUserId={session.user.id} 
        chatHeaderName={workspace?.agency?.name || "Agency Team"}
      />
    </div>
  );
}
