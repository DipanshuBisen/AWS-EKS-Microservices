import { useState, type FormEvent } from 'react';
import { extractApiErrorMessage } from '../api/axiosClient';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/useAuth';
import { emiService } from '../services/emiService';
import type { EmiDetails, EmiPayment } from '../types/lms';

export function EmiPage() {
  const { hasRole } = useAuth();
  const isBorrower = hasRole('user');
  const isStaff = hasRole('manager', 'admin');

  const [loanID, setLoanID] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [lookupLoanId, setLookupLoanId] = useState('');

  const [emiDetails, setEmiDetails] = useState<EmiDetails | null>(null);
  const [payments, setPayments] = useState<EmiPayment[]>([]);
  const [lastPayment, setLastPayment] = useState<EmiPayment | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleMakePayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericLoanId = Number(loanID);
    const amount = Number(paidAmount);
    if (!Number.isFinite(numericLoanId) || numericLoanId <= 0 || amount <= 0) return;

    setError(null);
    setFeedback(null);
    try {
      const payment = await emiService.makeEmiPayment({
        loanID: numericLoanId,
        paidAmount: amount,
      });
      setLastPayment(payment);
      setFeedback(`EMI payment #${payment.id} recorded (${payment.status}).`);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to record EMI payment.'));
    }
  }

  async function handleLoadLoanEmi(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(lookupLoanId);
    if (!Number.isFinite(id) || id <= 0) return;

    setError(null);
    try {
      const [emi, history, last] = await Promise.all([
        emiService.getEmiByLoanID(id),
        emiService.getEmiPaymentByLoanID(id).catch(() => []),
        emiService.getLastEmiPaymentByLoanID(id).catch(() => null),
      ]);
      setEmiDetails(emi);
      setPayments(history);
      setLastPayment(last);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load EMI details for loan.'));
    }
  }

  async function handleLoadAllPayments() {
    setError(null);
    try {
      const [all, last] = await Promise.all([
        emiService.getAllEmiPayment(),
        emiService.getLastEmiPayment().catch(() => null),
      ]);
      setPayments(all);
      setLastPayment(last);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to fetch all EMI payments.'));
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">EMI &amp; Payments Module</h1>
          <p className="mt-1 text-sm text-slate-400">
            Connected to <code className="text-blue-300">/action/emiPayment/makeEmiPayment</code>,{' '}
            <code className="text-blue-300">/query/queryEmi/*</code>, and{' '}
            <code className="text-blue-300">/query/queryEmiPayment/*</code>.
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
            <h2 className="text-lg font-semibold text-white">Make EMI Payment</h2>
            <form onSubmit={handleMakePayment} className="mt-4 flex flex-wrap gap-3">
              <input
                type="number"
                required
                placeholder="Loan ID"
                value={loanID}
                onChange={(e) => setLoanID(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                step="0.01"
                placeholder="Paid Amount"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
              >
                Pay EMI
              </button>
            </form>
          </section>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">EMI Schedule &amp; Payment History</h2>
            {isStaff && (
              <button
                type="button"
                onClick={handleLoadAllPayments}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
              >
                Load All EMI Payments
              </button>
            )}
          </div>

          <form onSubmit={handleLoadLoanEmi} className="flex max-w-md gap-2">
            <input
              type="number"
              placeholder="Loan ID"
              value={lookupLoanId}
              onChange={(e) => setLookupLoanId(e.target.value)}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
            >
              Fetch EMI Info
            </button>
          </form>

          {emiDetails && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-300">EMI Schedule</h3>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(emiDetails, null, 2)}
              </pre>
            </div>
          )}

          {lastPayment && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-300">Latest EMI Payment</h3>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(lastPayment, null, 2)}
              </pre>
            </div>
          )}

          {payments.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-300">Payment History</h3>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(payments, null, 2)}
              </pre>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
