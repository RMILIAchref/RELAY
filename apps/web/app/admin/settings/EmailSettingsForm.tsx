"use client";

import { useState } from "react";
import { updateEmailSettings } from "./actions";

export default function EmailSettingsForm({ agency }: { agency: any }) {
  const [provider, setProvider] = useState<"system" | "resend" | "smtp">(
    agency.smtpHost ? "smtp" : agency.resendApiKey ? "resend" : "system"
  );
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsSaving(true);
    await updateEmailSettings(formData);
    setIsSaving(false);
    alert("Email settings updated successfully!");
  }

  return (
    <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-6 shadow-sm max-w-2xl">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Email Configuration</h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
        Configure how Relay dispatches emails (like client invites) for your agency.
      </p>

      <form action={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email Provider</label>
          <div className="grid grid-cols-3 gap-3">
            <label className={`border dark:border-slate-700 rounded-lg p-3 cursor-pointer text-sm font-medium transition ${provider === 'system' ? 'border-primary-600 bg-primary-50 text-primary-900 dark:border-blue-500 dark:bg-blue-900/30 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
              <input type="radio" name="provider" value="system" checked={provider === 'system'} onChange={() => setProvider('system')} className="hidden" />
              System Default
            </label>
            <label className={`border dark:border-slate-700 rounded-lg p-3 cursor-pointer text-sm font-medium transition ${provider === 'resend' ? 'border-primary-600 bg-primary-50 text-primary-900 dark:border-blue-500 dark:bg-blue-900/30 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
              <input type="radio" name="provider" value="resend" checked={provider === 'resend'} onChange={() => setProvider('resend')} className="hidden" />
              Custom Resend Key
            </label>
            <label className={`border dark:border-slate-700 rounded-lg p-3 cursor-pointer text-sm font-medium transition ${provider === 'smtp' ? 'border-primary-600 bg-primary-50 text-primary-900 dark:border-blue-500 dark:bg-blue-900/30 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
              <input type="radio" name="provider" value="smtp" checked={provider === 'smtp'} onChange={() => setProvider('smtp')} className="hidden" />
              Custom SMTP
            </label>
          </div>
        </div>

        {provider !== "system" && (
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Send "From" Address</label>
            <input type="text" name="smtpFromEmail" defaultValue={agency.smtpFromEmail || ""} placeholder="Acme Agency <hello@acme.com>" className="w-full px-4 py-2 border dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 focus:outline-none" />
          </div>
        )}

        {provider === "resend" && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border dark:border-slate-800 rounded-lg space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Resend API Key</label>
              <input type="password" name="resendApiKey" defaultValue={agency.resendApiKey || ""} placeholder="re_123456789" required className="w-full px-4 py-2 border dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 focus:outline-none" />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Requires a verified domain on Resend matching your "From" address.</p>
            </div>
          </div>
        )}

        {provider === "smtp" && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border dark:border-slate-800 rounded-lg space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SMTP Host</label>
                <input type="text" name="smtpHost" defaultValue={agency.smtpHost || ""} placeholder="smtp.gmail.com" required className="w-full px-4 py-2 border dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Port</label>
                <input type="number" name="smtpPort" defaultValue={agency.smtpPort || 587} required className="w-full px-4 py-2 border dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SMTP Username</label>
              <input type="text" name="smtpUser" defaultValue={agency.smtpUser || ""} placeholder="email@gmail.com" required className="w-full px-4 py-2 border dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SMTP Password</label>
              <input type="password" name="smtpPassword" placeholder={agency.smtpPassword ? "•••••••• (Leave blank to keep unchanged)" : "App Password"} required={!agency.smtpPassword} className="w-full px-4 py-2 border dark:border-slate-700 dark:bg-slate-900 dark:text-white rounded-lg focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 focus:outline-none" />
            </div>
          </div>
        )}

        <div className="pt-4 border-t dark:border-slate-800 flex justify-end">
          <button type="submit" disabled={isSaving} className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-white transition disabled:opacity-50">
            {isSaving ? "Saving..." : "Save Configuration"}
          </button>
        </div>
      </form>
    </div>
  );
}
