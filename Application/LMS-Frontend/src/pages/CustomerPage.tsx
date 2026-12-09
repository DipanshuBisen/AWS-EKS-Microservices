import { useState, type FormEvent } from 'react';
import { extractApiErrorMessage } from '../api/axiosClient';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/useAuth';
import { customerService } from '../services/customerService';
import type { CustomerAccount, CustomerDetails, CustomerDetailsPayload } from '../types/lms';

const INITIAL_FORM: CustomerDetailsPayload = {
  customerId: '',
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'Male',
  email: '',
  phoneNumber: '',
  status: 'ACTIVE',
  address: {
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  },
  kycDetails: {
    aadhaarNumber: '',
    panNumber: '',
    kycStatus: 'PENDING',
  },
};

export function CustomerPage() {
  const { hasRole } = useAuth();
  const canSubmitProfile = hasRole('user', 'manager');
  const isAdmin = hasRole('admin');
  const isStaff = hasRole('admin', 'manager');

  const [form, setForm] = useState<CustomerDetailsPayload>(INITIAL_FORM);
  const [savedDetails, setSavedDetails] = useState<CustomerDetails | null>(null);
  const [lookupCusId, setLookupCusId] = useState('');
  const [lookupTableId, setLookupTableId] = useState('');
  const [lookupDetails, setLookupDetails] = useState<CustomerDetails | null>(null);
  const [customers, setCustomers] = useState<CustomerAccount[]>([]);
  const [lookupUsername, setLookupUsername] = useState('');
  const [foundAccount, setFoundAccount] = useState<CustomerAccount | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleAddAllInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    setLoading(true);
    try {
      const result = await customerService.addAllInfo(form);
      setSavedDetails(result);
      setFeedback(`Customer details saved for ${result.customerId}.`);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to save customer details.'));
    } finally {
      setLoading(false);
    }
  }

  async function handleLookupByCusId(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lookupCusId.trim()) return;
    setError(null);
    setFeedback(null);
    try {
      const data = await customerService.getCustomerDetailsByCusID(lookupCusId.trim());
      setLookupDetails(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to fetch customer details.'));
    }
  }

  async function handleLookupByTableId(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(lookupTableId);
    if (!Number.isFinite(id) || id <= 0) return;
    setError(null);
    setFeedback(null);
    try {
      const data = isStaff
        ? await customerService.getCustomerDetailsByID(id)
        : await customerService.getCustomerDetailsByCustomerTableID(id);
      setLookupDetails(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to fetch customer details by ID.'));
    }
  }

  async function handleLoadAllCustomers() {
    setError(null);
    setFeedback(null);
    try {
      const list = await customerService.getAllCustomer();
      setCustomers(list);
      setFeedback(`Loaded ${list.length} customer account(s).`);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load customers.'));
    }
  }

  async function handleLookupByUsername(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lookupUsername.trim()) return;
    setError(null);
    try {
      const account = await customerService.getCustomerByUserName(lookupUsername.trim());
      setFoundAccount(account);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Customer username lookup failed.'));
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Customer &amp; KYC Module</h1>
          <p className="mt-1 text-sm text-slate-400">
            Connected to <code className="text-blue-300">/action/customerDetails</code> and{' '}
            <code className="text-blue-300">/query/queryCustomer*</code> via API Gateway.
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

        {canSubmitProfile && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Submit Customer Profile &amp; KYC</h2>
            <form onSubmit={handleAddAllInfo} className="mt-4 grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Customer ID (e.g. CUS101)"
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="First Name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Last Name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="date"
                required
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="email"
                required
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Phone Number"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Address Line 1"
                value={form.address.addressLine1}
                onChange={(e) =>
                  setForm({ ...form, address: { ...form.address, addressLine1: e.target.value } })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Address Line 2"
                value={form.address.addressLine2}
                onChange={(e) =>
                  setForm({ ...form, address: { ...form.address, addressLine2: e.target.value } })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={form.address.city}
                onChange={(e) =>
                  setForm({ ...form, address: { ...form.address, city: e.target.value } })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="State"
                value={form.address.state}
                onChange={(e) =>
                  setForm({ ...form, address: { ...form.address, state: e.target.value } })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Pincode"
                value={form.address.pincode}
                onChange={(e) =>
                  setForm({ ...form, address: { ...form.address, pincode: e.target.value } })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Country"
                value={form.address.country}
                onChange={(e) =>
                  setForm({ ...form, address: { ...form.address, country: e.target.value } })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Aadhaar Number"
                value={form.kycDetails.aadhaarNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    kycDetails: { ...form.kycDetails, aadhaarNumber: e.target.value },
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="PAN Number"
                value={form.kycDetails.panNumber}
                onChange={(e) =>
                  setForm({
                    ...form,
                    kycDetails: { ...form.kycDetails, panNumber: e.target.value },
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {loading ? 'Saving...' : 'Save Customer Details'}
                </button>
              </div>
            </form>

            {savedDetails && (
              <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(savedDetails, null, 2)}
              </pre>
            )}
          </section>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Lookup Customer Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <form onSubmit={handleLookupByCusId} className="flex gap-2">
              <input
                type="text"
                placeholder="Customer ID (e.g. CUS101)"
                value={lookupCusId}
                onChange={(e) => setLookupCusId(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
              >
                By CusID
              </button>
            </form>

            <form onSubmit={handleLookupByTableId} className="flex gap-2">
              <input
                type="number"
                placeholder="Numeric ID"
                value={lookupTableId}
                onChange={(e) => setLookupTableId(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
              >
                By ID
              </button>
            </form>
          </div>

          {lookupDetails && (
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
              {JSON.stringify(lookupDetails, null, 2)}
            </pre>
          )}
        </section>

        {isAdmin && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">Admin Customer Directory</h2>
              <button
                type="button"
                onClick={handleLoadAllCustomers}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
              >
                Load All Customers
              </button>
            </div>

            <form onSubmit={handleLookupByUsername} className="flex max-w-md gap-2">
              <input
                type="text"
                placeholder="Search by username"
                value={lookupUsername}
                onChange={(e) => setLookupUsername(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600"
              >
                Lookup
              </button>
            </form>

            {foundAccount && (
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(foundAccount, null, 2)}
              </pre>
            )}

            {customers.length > 0 && (
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-300">
                {JSON.stringify(customers, null, 2)}
              </pre>
            )}
          </section>
        )}
      </div>
    </AppLayout>
  );
}
