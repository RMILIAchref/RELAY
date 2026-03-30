"use client";

import { useState } from "react";
import Link from "next/link";
import { UploadDropzone } from "@/lib/uploadthing";
import { createDeliverable } from "./actions";

export default function DeliverableForm({ projectId, workspaceId }: { projectId: string; workspaceId: string }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("DESIGN");
  const [fileUrl, setFileUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!title || !type) return;

    setIsSaving(true);
    await createDeliverable(projectId, workspaceId, title, type, fileUrl || null, linkUrl || null);
  }

  return (
    <div className="bg-white border rounded-xl p-6 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
            Deliverable Title
          </label>
          <input
            type="text"
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Homepage Wireframes V2"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div>
           <label htmlFor="type" className="block text-sm font-medium text-slate-700 mb-1">
             Asset Type
           </label>
           <select
             id="type"
             required
             value={type}
             onChange={(e) => setType(e.target.value)}
             className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
           >
             <option value="DESIGN">Design Asset</option>
             <option value="DOCUMENT">Document / Pitch</option>
             <option value="CODE">Code Release</option>
             <option value="OTHER">Other</option>
           </select>
        </div>

        <div>
          <label htmlFor="linkUrl" className="block text-sm font-medium text-slate-700 mb-1">
            External Link (Optional)
          </label>
          <input
            type="url"
            id="linkUrl"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://figma.com/..."
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <p className="text-xs text-slate-500 mt-1">If hosted elsewhere, like Figma or Google Drive.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Upload File
          </label>
          
          {fileUrl ? (
            <div className="p-4 border rounded-lg bg-green-50 flex items-center justify-between">
              <span className="text-green-700 font-medium text-sm">File uploaded successfully!</span>
              <button 
                type="button" 
                onClick={() => setFileUrl("")} 
                className="text-xs text-green-700 underline font-medium hover:text-green-800"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="border border-dashed rounded-xl overflow-hidden hover:bg-gray-50 transition">
              <UploadDropzone
                endpoint="deliverableUploader"
                onUploadBegin={() => setIsUploading(true)}
                onClientUploadComplete={(res) => {
                  setIsUploading(false);
                  if (res && res.length > 0) {
                    setFileUrl(res[0].url);
                  }
                }}
                onUploadError={(error: Error) => {
                  setIsUploading(false);
                  alert(`ERROR! ${error.message}`);
                }}
              />
            </div>
          )}
        </div>

        <div className="pt-4 border-t flex justify-end gap-3">
          <Link 
            href={`/projects/${projectId}`}
            className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Add Deliverable"}
          </button>
        </div>
      </form>
    </div>
  );
}
