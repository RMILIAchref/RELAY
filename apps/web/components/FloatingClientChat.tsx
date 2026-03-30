"use client";

import { useState } from "react";
import { WorkspaceChat } from "./WorkspaceChat";

export function FloatingClientChat({ 
  workspaceId, 
  currentUserId,
  chatHeaderName
}: { 
  workspaceId: string; 
  currentUserId: string; 
  chatHeaderName: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-0 right-12 z-50 flex flex-col items-end">
      
      {/* Expanded Chat Windows */}
      {isOpen && (
        <div className="w-[400px] h-[600px] bg-white border-x border-t border-slate-200 shadow-2xl rounded-t-xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-200">
           {/* Custom header that overrides the embedded WorkspaceChat header to feel embedded */}
           <div 
             className="bg-primary-600 text-white px-4 py-3 flex justify-between items-center cursor-pointer select-none"
             onClick={() => setIsOpen(false)}
           >
              <div className="font-semibold text-sm flex items-center gap-2">
                 <span className="flex h-2 w-2 relative">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                 </span>
                 Chat with {chatHeaderName}
              </div>
              <button 
                 className="text-white hover:bg-primary-700 rounded-sm p-1 transition"
                 onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
              >
                 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
           </div>
           
           <div className="flex-1 overflow-hidden relative">
              <WorkspaceChat 
                 workspaceId={workspaceId} 
                 currentUserId={currentUserId} 
                 currentUserType="client" 
                 hideHeader={true}
              />
           </div>
        </div>
      )}

      {/* Collapsed Facebook-style Bottom Tab */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-[300px] h-[48px] bg-primary-600 hover:bg-primary-700 text-white rounded-t-xl shadow-lg flex items-center justify-between px-4 transition-colors select-none group"
        >
          <div className="font-semibold text-sm flex items-center gap-2">
             <span className="flex h-2 w-2 relative">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
             </span>
             Messaging
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-70 group-hover:opacity-100 transition"><path d="m18 15-6-6-6 6"/></svg>
        </button>
      )}
    </div>
  );
}
