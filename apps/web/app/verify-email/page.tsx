import Link from 'next/link';
import { RelayLogoAuth } from '@/components/relay-logo';

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800 p-8 transition-colors text-center">
        <div className="mb-6 flex justify-center">
          <div className="h-16 w-16 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Check your email</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          A sign in link has been sent to your email address. Click the link in the email to sign in securely.
        </p>

        <Link
          href="/login"
          className="text-sm font-semibold text-slate-900 dark:text-white hover:underline"
        >
          &larr; Back to login
        </Link>
      </div>
    </div>
  );
}
