"use client";

import { useState, useRef, useEffect } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface Message {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorType: 'member' | 'client';
  isMeetingCard: boolean;
  meetingUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export function WorkspaceChat({ 
  workspaceId, 
  currentUserId,
  currentUserType,
  hideHeader
}: { 
  workspaceId: string, 
  currentUserId: string,
  currentUserType: 'admin' | 'client',
  hideHeader?: boolean
}) {
  const [input, setInput] = useState("");
  const [isInjectingMeeting, setIsInjectingMeeting] = useState(false);
  const [meetingLinkInput, setMeetingLinkInput] = useState("");
  
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: messages, error, mutate } = useSWR<Message[]>(
    `/api/messages/${workspaceId}`, 
    fetcher, 
    { refreshInterval: 3000 } // Poll every 3 seconds for instant-like feel
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });

    if (messages) {
       const hasUnread = messages.some(m => !m.isRead && m.authorId !== currentUserId);
       if (hasUnread) {
          fetch(`/api/messages/${workspaceId}/read`, { method: 'PUT' });
       }
    }
  }, [messages, workspaceId, currentUserId]);

  if (error) console.error("SWR Fetch Error:", error);

  async function sendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!input.trim() && !isInjectingMeeting) return;

    const payload = isInjectingMeeting ? {
       content: "Please join the video call using the link below.",
       isMeetingCard: true,
       meetingUrl: meetingLinkInput || "https://meet.google.com/new"
    } : {
       content: input.trim(),
       isMeetingCard: false,
       meetingUrl: null
    };

    const tempId = Math.random().toString();
    mutate((current) => [
      ...(current || []), 
      { ...payload, id: tempId, authorId: currentUserId, authorName: "You", authorType: currentUserType === 'admin' ? 'member' : 'client', isRead: false, createdAt: new Date().toISOString() } as Message
    ], false);

    setInput("");
    setIsInjectingMeeting(false);
    setMeetingLinkInput("");

    await fetch(`/api/messages/${workspaceId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    mutate();
  }

  return (
    <div className={`flex flex-col ${hideHeader ? 'h-full outline-none' : 'h-[600px] border shadow-sm rounded-xl'} bg-white dark:bg-slate-900 overflow-hidden border-slate-200 dark:border-slate-800`}>
      {!hideHeader && (
        <div className="bg-slate-50 dark:bg-slate-800/50 border-b dark:border-slate-800 px-6 py-4 flex justify-between items-center z-10 relative">
           <div>
              <h3 className="font-bold text-slate-800 dark:text-white">Workspace Chat</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Real-time collaboration</p>
           </div>
           {currentUserType === 'admin' && (
              <button 
                 onClick={() => setIsInjectingMeeting(!isInjectingMeeting)}
                 className="text-sm px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition flex items-center gap-2"
              >
                 <span>📹</span> Send Meeting
              </button>
           )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
        {(!messages || messages.length === 0) && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
             <div className="text-4xl mb-3">👋</div>
             <p>No messages yet. Say hello!</p>
          </div>
        )}
        
        {messages?.map((msg) => {
          const isMe = msg.authorId === currentUserId;
          const isClientBubble = msg.authorType === 'client';
          
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-2`}>
               <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 px-1">
                 {msg.authorName} &bull; {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
               </span>
               <div className={`max-w-[75%] px-4 pt-2.5 pb-2.5 shadow-sm relative ${
                 isMe 
                   ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm pb-6 min-w-[70px]' 
                   : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl rounded-bl-sm border border-slate-200 dark:border-slate-700'
               }`}>
                  <p className="whitespace-pre-wrap text-[15px] leading-snug">{msg.content}</p>
                  
                  {msg.isMeetingCard && msg.meetingUrl && (
                     <div className="mt-3 bg-white/10 border border-white/20 p-3 rounded-xl flex flex-col gap-2">
                        <div className="flex items-center gap-2 font-semibold text-sm">
                           <span>📹</span> Video Call Created
                        </div>
                        <a href={msg.meetingUrl} target="_blank" rel="noreferrer" className="mt-1 block text-center bg-white text-blue-900 hover:bg-slate-50 font-bold py-2 rounded-lg text-sm transition shadow-sm">
                           Join Meeting Now
                        </a>
                     </div>
                  )}

                  {/* WhatsApp Style Checkmarks for Sent Messages */}
                  {isMe && (
                     <div className="absolute bottom-1 right-2 flex items-center">
                        {msg.isRead ? (
                           <svg viewBox="0 0 16 15" width="14" height="13" className="text-blue-200 relative"><path fill="currentColor" d="m15.01 3.316-.473-.472a.684.684 0 0 0-.964 0l-6.059 6.06-2.436-2.436a.684.684 0 0 0-.964 0l-.473.473a.684.684 0 0 0 0 .964l3.391 3.391c.266.266.698.266.964 0l7.014-7.015a.684.684 0 0 0 0-.965zm-4.717-1.436a.684.684 0 0 0-.964 0l-5.69 5.689-1.341-1.34a.684.684 0 0 0-.964 0l-.472.472a.684.684 0 0 0 0 .964l2.295 2.296L4 10.79l6.234-6.234.472-.473a.684.684 0 0 0 0-.965l-.413-.413V1.88z"></path></svg>
                        ) : (
                           <svg viewBox="0 0 16 15" width="14" height="13" className="text-white/60 relative"><path fill="currentColor" d="m15.01 3.316-.473-.472a.684.684 0 0 0-.964 0l-6.059 6.06-2.436-2.436a.684.684 0 0 0-.964 0l-.473.473a.684.684 0 0 0 0 .964l3.391 3.391c.266.266.698.266.964 0l7.014-7.015a.684.684 0 0 0 0-.965zm-4.717-1.436a.684.684 0 0 0-.964 0l-5.69 5.689-1.341-1.34a.684.684 0 0 0-.964 0l-.472.472a.684.684 0 0 0 0 .964l2.295 2.296L4 10.79l6.234-6.234.472-.473a.684.684 0 0 0 0-.965l-.413-.413V1.88z"></path></svg>
                        )}
                     </div>
                  )}
               </div>
               
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {isInjectingMeeting && (
         <div className="bg-blue-50 dark:bg-slate-800/80 border-t border-blue-100 dark:border-slate-800 p-4 flex gap-3 items-center">
            <span className="text-xl">📹</span>
            <input 
               type="text" 
               placeholder="Paste Google Meet or Zoom link here..." 
               className="flex-1 bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 px-3 py-2 rounded focus:outline-none focus:border-blue-400 dark:focus:border-blue-500 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
               value={meetingLinkInput}
               onChange={e => setMeetingLinkInput(e.target.value)}
            />
            <button onClick={() => sendMessage()} className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium shadow-sm hover:bg-blue-700 transition">
               Send Room
            </button>
            <button onClick={() => setIsInjectingMeeting(false)} className="text-slate-400 hover:text-slate-600 px-2 flex items-center justify-center">
               ✕
            </button>
         </div>
      )}

      {(!isInjectingMeeting) && (
        <form onSubmit={sendMessage} className="p-4 bg-white dark:bg-slate-900 border-t dark:border-slate-800 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-400 dark:focus:border-blue-500 focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 rounded-full px-5 py-2.5 outline-none transition text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          <button 
            type="submit" 
            disabled={!input.trim()}
            className="bg-blue-600 text-white rounded-full px-6 py-2.5 font-bold text-sm disabled:opacity-50 disabled:bg-slate-300 hover:bg-blue-700 transition shadow-sm"
          >
            Send
          </button>
        </form>
      )}
    </div>
  );
}
