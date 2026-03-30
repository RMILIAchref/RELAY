import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";

export default async function AdminDashboard() {
  const session = await auth();
  const memberships = (session?.user as { memberships?: Array<{ agencyId: string }> })?.memberships || [];
  const agencyId = memberships[0]?.agencyId;
  
  // Handled by layout, but kept for type safety locally
  if (!agencyId) return null;

  const agency = await adminPrisma.agency.findUnique({
     where: { id: agencyId },
     include: { workspaces: { include: { clients: true, projects: true } } }
  });

  const totalClients  = agency?.workspaces.reduce((acc: number, ws: { clients: unknown[] }) => acc + ws.clients.length, 0);
  const totalProjects = agency?.workspaces.reduce((acc: number, ws: { projects: unknown[] }) => acc + ws.projects.length, 0);

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-[2rem] p-10 text-white shadow-xl">
         <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950 opacity-100"></div>
         <div className="absolute top-0 right-0 w-64 h-64 bg-slate-600 opacity-20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
         <div className="absolute bottom-0 left-10 w-48 h-48 bg-blue-600 opacity-10 rounded-full blur-3xl transform -translate-y-1/4"></div>
         
         <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
               <h2 className="text-3xl lg:text-4xl font-bold mb-3 tracking-tight text-white">Welcome back, {agency?.name}</h2>
               <p className="text-slate-300 text-lg max-w-xl leading-relaxed">Here is an overview of your agency&apos;s performance, active workspaces, and client deliverables.</p>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-8 bg-white border border-slate-200/60 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-center transition-all hover:shadow-md">
           <div className="flex items-center gap-3 text-slate-500 mb-3">
              <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              <span className="font-semibold text-sm uppercase tracking-wider">Active Workspaces</span>
           </div>
           <div className="text-4xl font-bold text-slate-800 tracking-tight">{agency?.workspaces.length}</div>
        </div>
        
        <div className="p-8 bg-white border border-slate-200/60 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-center transition-all hover:shadow-md">
           <div className="flex items-center gap-3 text-slate-500 mb-3">
              <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              <span className="font-semibold text-sm uppercase tracking-wider">Total Clients</span>
           </div>
           <div className="text-4xl font-bold text-slate-800 tracking-tight">{totalClients}</div>
        </div>
        
        <div className="p-8 bg-white border border-slate-200/60 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-center transition-all hover:shadow-md">
           <div className="flex items-center gap-3 text-slate-500 mb-3">
              <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
              <span className="font-semibold text-sm uppercase tracking-wider">Managed Projects</span>
           </div>
           <div className="text-4xl font-bold text-slate-800 tracking-tight">{totalProjects}</div>
        </div>
      </div>
    </div>
  );
}
