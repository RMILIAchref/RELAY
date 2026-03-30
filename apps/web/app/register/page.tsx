'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { RelayLogoAuth } from '@/components/relay-logo';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function RegisterPage() {
  const [agencyName, setAgencyName] = useState('');
  const [agencySlug, setAgencySlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  // Auto-derive slug from agency name unless user has manually edited it
  useEffect(() => {
    if (!slugManuallyEdited) {
      setAgencySlug(slugify(agencyName));
    }
  }, [agencyName, slugManuallyEdited]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agencyName, agencySlug, ownerName, email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        setLoading(false);
        return;
      }

      // Success — redirect to login with success flag
      router.push('/login?registered=1');
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 p-8 transition-colors">
        {/* Header */}
        <div className="mb-8 text-center">
          <RelayLogoAuth />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create your agency</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
            Set up your Relay account in seconds
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Agency Name */}
          <div>
            <label htmlFor="agencyName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Agency name
            </label>
            <input
              id="agencyName"
              type="text"
              required
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder="Acme Digital"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>

          {/* Agency Slug */}
          <div>
            <label htmlFor="agencySlug" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Agency slug
              <span className="text-slate-400 dark:text-slate-500 font-normal ml-1 text-xs">(used in your portal URL)</span>
            </label>
            <div className="relative">
              <input
                id="agencySlug"
                type="text"
                required
                value={agencySlug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setAgencySlug(slugify(e.target.value));
                }}
                placeholder="acme-digital"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 text-slate-900 dark:text-slate-100 text-sm font-mono"
              />
            </div>
            {agencySlug && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Portal: <span className="font-mono">{agencySlug}.relay.app</span>
              </p>
            )}
          </div>

          {/* Owner Name */}
          <div>
            <label htmlFor="ownerName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Your name
            </label>
            <input
              id="ownerName"
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Alice Smith"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alice@acme.com"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-500 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !agencySlug}
            className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg py-2.5 font-semibold text-sm hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-60 transition"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-slate-500 dark:text-slate-400 mt-6 text-center">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-slate-900 dark:text-white hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
