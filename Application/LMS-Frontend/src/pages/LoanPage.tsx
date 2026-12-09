import { useState, type FormEvent } from 'react';
import { extractApiErrorMessage } from '../api/axiosClient';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/useAuth';
import { loanService } from '../services/loanService';
import { queryService } from '../services/queryService';
import type { LoanApplyRequest, LoanEntity, LoanStatus, LoanSummary, UniversalDetails } from '../types/lms';

const MANAGEABLE_STATUSES: LoanStatus[] = ['APPROVED', 'REJECTED', 'CLOSED', 'CANCELED'];
const QUERY_STATUSES: LoanStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'CLOSED', 'CANCELED'];

export function LoanPage() {
  const { hasRole } = useAuth();
  const isBorrower = hasRole('user');
  const isStaff = hasRole('manager', 'admin');

  const [applyForm, setApplyForm] = useState<LoanApplyRequest>({
    loanType: 'Personal Loan',
    loanAmount: 100000,
    tenureMonths: 12,
    employmentType: 'Salaried',
    monthlyIncome: 50000,
  });
  const [appliedLoan, setAppliedLoan] = useState<LoanEntity | null>(null);

  const [cancelLoanId, setCancelLoanId] = useState('');
  const [manageLoanId, setManageLoanId] = useState('');
  const [manageStatusValue, setManageStatusValue] = useState<LoanStatus>('APPROVED');

  const [queryLoanId, setQueryLoanId] = useState('');
  const [queryStatus, setQueryStatus] = useState<LoanStatus>('PENDING');
  const [loanResult, setLoanResult] = useState<LoanSummary | null>(null);
  const [universalResult, setUniversalResult] = useState<UniversalDetails | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleApplyLoan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const loan = await loanService.applyLoan(applyForm);
      setAppliedLoan(loan);
      setFeedback(`Loan application #${loan.id} created (${loan.loanStatus}).`);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Loan application failed.'));
    }
  }

  async function handleCancelLoan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(cancelLoanId);
    if (!Number.isFinite(id) || id <= 0) return;
    setError(null);
    setFeedback(null);
    try {
      const message = await loanService.cancelApplication(id);
      setFeedback(message);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to cancel loan.'));
    }
  }

  async function handleManageStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(manageLoanId);
    if (!Number.isFinite(id) || id <= 0) return;
    setError(null);
    setFeedback(null);
    try {
      const message = await loanService.manageStatus(id, manageStatusValue);
      setFeedback(message);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to update loan status.'));
    }
  }

  async function handleQueryLoanById(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(queryLoanId);
    if (!Number.isFinite(id) || id <= 0) return;
    setError(null);
    try {
      const [loan, universal] = await Promise.all([
        queryService.getLoanByID(id),
        queryService.getUniversal(id).catch(() => null),
      ]);
      setLoanResult(loan);
      setUniversalResult(universal);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Loan query failed.'));
    }
  }

  async function handleQueryByStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const loan = await queryService.getLoanByLoanStatus(queryStatus);
      setLoanResult(loan);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Status query failed.'));
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Loans &amp; Query Module</h1>
          <p className="mt-1 text-sm text-slate-400">
            Connected to <code className="text-blue-300">/action/loan/*</code> and{' '}
            <code className="text-blue-300">/query/queryLoan/*</code>,{' '}
            <code className="text-blue-300">/query/queryUniversal/getUniversal</code>.
          </p>
        </div>

        {feedback && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {feedback}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {isBorrower && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Apply for a Loan</h2>
            <form onSubmit={handleApplyLoan} className="mt-4 grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Loan Type (e.g. Personal Loan)"
                value={applyForm.loanType}
                onChange={(e) => setApplyForm({ ...applyForm, loanType: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Loan Amount"
                value={applyForm.loanAmount}
                onChange={(e) => setApplyForm({ ...applyForm, loanAmount: Number(e.target.value) })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Tenure (Months)"
                value={applyForm.tenureMonths}
                onChange={(e) => setApplyForm({ ...applyForm, tenureMonths: Number(e.target.value) })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Employment Type"
                value={applyForm.employmentType}
                onChange={(e) => setApplyForm({ ...applyForm, employmentType: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                min={0}
                placeholder="Monthly Income"
                value={applyForm.monthlyIncome}
                onChange={(e) => setApplyForm({ ...applyForm, monthlyIncome: Number(e.target.value) })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
              >
                Submit Loan Application
              </button>
            </form>

            {appliedLoan && (
              <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(appliedLoan, null, 2)}
              </pre>
            )}

            <form onSubmit={handleCancelLoan} className="mt-6 flex max-w-md gap-2">
              <input
                type="number"
                placeholder="Loan ID to cancel"
                value={cancelLoanId}
                onChange={(e) => setCancelLoanId(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500"
              >
                Cancel Application
              </button>
            </form>
          </section>
        )}

        {isStaff && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Manage Loan Status (Manager / Admin)</h2>
            <form onSubmit={handleManageStatus} className="mt-4 flex flex-wrap gap-3">
              <input
                type="number"
                required
                placeholder="Loan ID"
                value={manageLoanId}
                onChange={(e) => setManageLoanId(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <select
                value={manageStatusValue}
                onChange={(e) => setManageStatusValue(e.target.value as LoanStatus)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {MANAGEABLE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Update Status
              </button>
            </form>
          </section>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Query Loans &amp; Universal View</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <form onSubmit={handleQueryLoanById} className="flex gap-2">
              <input
                type="number"
                placeholder="Loan ID"
                value={queryLoanId}
                onChange={(e) => setQueryLoanId(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
              >
                Get Loan &amp; Universal
              </button>
            </form>

            {isStaff && (
              <form onSubmit={handleQueryByStatus} className="flex gap-2">
                <select
                  value={queryStatus}
                  onChange={(e) => setQueryStatus(e.target.value as LoanStatus)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  {QUERY_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
                >
                  Query by Status
                </button>
              </form>
            )}
          </div>

          {loanResult && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-300">Loan Summary</h3>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(loanResult, null, 2)}
              </pre>
            </div>
          )}

          {universalResult && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-300">Universal Details</h3>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(universalResult, null, 2)}
              </pre>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
