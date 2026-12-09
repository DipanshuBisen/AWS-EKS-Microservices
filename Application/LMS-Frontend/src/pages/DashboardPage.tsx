import { Link } from 'react-router-dom';
import { CreditCard, FileText, Users } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { ENV } from '../config/env';
import { useAuth } from '../context/useAuth';

const MODULES = [
  {
    to: '/customer',
    title: 'Customer & KYC',
    description: 'Submit customer profile, address, and KYC details or inspect customer records.',
    icon: Users,
  },
  {
    to: '/loans',
    title: 'Loans & Queries',
    description: 'Apply for loans, cancel applications, approve/reject status, and query loan data.',
    icon: FileText,
  },
  {
    to: '/emi',
    title: 'EMI & Payments',
    description: 'Inspect EMI schedules, pay monthly installments, and view payment history.',
    icon: CreditCard,
  },
] as const;

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <AppLayout>
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h1 className="text-xl font-semibold text-white">Authenticated Session</h1>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <dt className="text-xs uppercase tracking-wider text-slate-400">Username</dt>
              <dd className="mt-1 text-base font-medium text-white">{user?.username}</dd>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <dt className="text-xs uppercase tracking-wider text-slate-400">Roles</dt>
              <dd className="mt-1 flex flex-wrap gap-1.5">
                {user?.roles.map((role) => (
                  <span
                    key={role}
                    className="rounded-md bg-blue-500/20 px-2 py-0.5 text-xs font-semibold text-blue-300"
                  >
                    {role}
                  </span>
                ))}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <dt className="text-xs uppercase tracking-wider text-slate-400">API Gateway</dt>
              <dd className="mt-1 truncate font-mono text-sm text-slate-300">
                {ENV.API_BASE_URL}
              </dd>
            </div>
          </dl>
          {user?.expiresAt && (
            <p className="mt-4 text-xs text-slate-400">
              Active token expires at: {new Date(user.expiresAt).toLocaleString()}
            </p>
          )}
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {MODULES.map(({ to, title, description, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-blue-500/60 hover:bg-slate-900/90"
            >
              <Icon className="h-6 w-6 text-blue-400" />
              <h2 className="mt-4 text-lg font-semibold text-white group-hover:text-blue-300">
                {title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">{description}</p>
            </Link>
          ))}
        </section>
      </div>
    </AppLayout>
  );
}
