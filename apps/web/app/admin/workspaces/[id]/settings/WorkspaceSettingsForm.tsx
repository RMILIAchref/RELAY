"use client";

import { useState } from "react";
import Link from "next/link";
import { UploadDropzone } from "@/lib/uploadthing";

type Workspace = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  primaryColor: string | null;
};

export default function WorkspaceSettingsForm({
  workspace,
  updateWorkspace,
}: {
  workspace: Workspace;
  updateWorkspace: (formData: FormData) => void;
}) {
  const [logoUrl, setLogoUrl] = useState(workspace.logoUrl || "");

  return (
    <form action={updateWorkspace} className="space-y-6">
      <input type="hidden" name="logoUrl" value={logoUrl} />

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Workspace Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          defaultValue={workspace.name}
          className="w-full px-4 py-2 border dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500"
        />
      </div>

      <div>
        <label htmlFor="slug" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          URL Slug
        </label>
        <div className="flex border dark:border-slate-700 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-slate-900 dark:focus-within:ring-slate-500">
          <span className="bg-slate-50 dark:bg-slate-800 dark:border-slate-700 border-r px-4 py-2 text-slate-500 dark:text-slate-400 text-sm select-none flex items-center">
            app.relay.app/portal/
          </span>
          <input
            type="text"
            id="slug"
            name="slug"
            required
            defaultValue={workspace.slug}
            className="flex-1 px-4 py-2 bg-white dark:bg-slate-900 dark:text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="pt-4 border-t dark:border-slate-800">
        <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-4">Branding</h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Brand Logo
            </label>
            <div className="flex flex-col sm:flex-row gap-6 items-start">
               {logoUrl ? (
                 <div className="w-32 h-32 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center p-4 bg-[#FAFAFA] dark:bg-slate-800/50 relative group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                    <button 
                       type="button" 
                       onClick={() => setLogoUrl("")}
                       className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition"
                    >
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                 </div>
               ) : (
                 <div className="w-full max-w-sm">
                   <UploadDropzone
                     endpoint="logoUploader"
                     onClientUploadComplete={(res) => {
                       if (res && res[0]) {
                         setLogoUrl(res[0].url);
                       }
                     }}
                     onUploadError={(error: Error) => {
                       alert(`ERROR! ${error.message}`);
                     }}
                     className="ut-button:bg-slate-900 ut-button:ut-readying:bg-slate-900/50 ut-label:text-blue-600 focus-within:ring-slate-900 focus-within:ring-2 border-slate-300"
                   />
                 </div>
               )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Upload a transparent PNG or SVG for the best results.</p>
          </div>

          <div>
            <label htmlFor="primaryColor" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Brand Primary Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                id="primaryColor"
                name="primaryColor"
                defaultValue={workspace.primaryColor || "#2563EB"}
                className="w-10 h-10 p-1 border dark:border-slate-700 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="text-sm text-slate-500 dark:text-slate-400">Used for client portal accents</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t dark:border-slate-800 flex justify-end gap-3">
        <Link
          href={`/admin/workspaces/${workspace.id}`}
          className="px-4 py-2 border dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          Cancel
        </Link>
        <button
          type="submit"
          className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-white transition shadow-sm hover:shadow"
        >
          Save Settings
        </button>
      </div>
    </form>
  );
}
