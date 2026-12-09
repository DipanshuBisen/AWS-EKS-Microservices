import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 text-center">
      <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-amber-400" />
        <h1 className="text-2xl font-bold text-white">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-400">
          Your current role does not have permission to view this page.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
