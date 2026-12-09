import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { CreditCard, FileText, LayoutDashboard, LogOut, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { extractApiErrorMessage } from '../api/axiosClient';
import { useAuth } from '../context/useAuth';

interface AppLayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/customer', label: 'Customer & KYC', icon: Users },
  { to: '/loans', label: 'Loans & Queries', icon: FileText },
  { to: '/emi', label: 'EMI & Payments', icon: CreditCard },
] as const;

export function AppLayout({ children }: AppLayoutProps) {
  const { user, refreshSession, logout } = useAuth();
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefreshToken() {
    setRefreshMessage(null);
    setRefreshError(null);
    setRefreshing(true);
    try {
      const tokens = await refreshSession();
      if (tokens) {
        setRefreshMessage('Access token refreshed via /security/consumer/getActiveToken.');
      } else {
        setRefreshError('Refresh token expired or missing. Please log in again.');
      }
    } catch (err) {
      setRefreshError(extractApiErrorMessage(err, 'Failed to refresh token.'));
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
            <span className="text-lg font-semibold">Loan Management System</span>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden text-xs text-slate-400 sm:inline">
              {user?.username} ({user?.roles.join(', ')})
            </span>
            <button
              type="button"
              onClick={handleRefreshToken}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/90 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-rose-500"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-6">
        {refreshMessage && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {refreshMessage}
          </div>
        )}
        {refreshError && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {refreshError}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
