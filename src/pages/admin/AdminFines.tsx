import { useState, useMemo } from 'react';
import { fineStore, userStore, bookStore, issuedStore } from '../../store';
import { DollarSign, Check, Search } from 'lucide-react';

export default function AdminFines() {
  const [fines, setFines] = useState(() => fineStore.getAll());
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');

  const enrichedFines = useMemo(() => {
    return fines.map(f => {
      const user = userStore.getById(f.userId);
      const issuedRecord = issuedStore.getAll().find(i => i.id === f.issuedBookId);
      const book = issuedRecord ? bookStore.getById(issuedRecord.bookId) : null;
      return { ...f, user, book, issuedRecord };
    });
  }, [fines]);

  const filtered = useMemo(() => {
    return enrichedFines.filter(f => {
      const matchesSearch = !search ||
        f.user?.name.toLowerCase().includes(search.toLowerCase()) ||
        f.book?.title.toLowerCase().includes(search.toLowerCase());
      const matchesFilter =
        filter === 'all' ||
        (filter === 'unpaid' && !f.paid) ||
        (filter === 'paid' && f.paid);
      return matchesSearch && matchesFilter;
    });
  }, [enrichedFines, search, filter]);

  const totalUnpaid = fines.filter(f => !f.paid).reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = fines.filter(f => f.paid).reduce((sum, f) => sum + f.amount, 0);

  const markPaid = (fineId: string) => {
    fineStore.markPaid(fineId);
    setFines(fineStore.getAll());
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Fine Management</h1>
        <p className="text-slate-500 mt-1">Track and manage overdue fines (₹5 per day)</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-sm text-slate-500">Total Fines</p>
          <p className="text-2xl font-bold text-slate-800">₹{totalUnpaid + totalPaid}</p>
          <p className="text-xs text-slate-400 mt-1">{fines.length} fine records</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-sm text-slate-500">Unpaid</p>
          <p className="text-2xl font-bold text-red-500">₹{totalUnpaid}</p>
          <p className="text-xs text-slate-400 mt-1">{fines.filter(f => !f.paid).length} pending</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-sm text-slate-500">Collected</p>
          <p className="text-2xl font-bold text-emerald-600">₹{totalPaid}</p>
          <p className="text-xs text-slate-400 mt-1">{fines.filter(f => f.paid).length} paid</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by member or book..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'unpaid', 'paid'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer capitalize ${
                filter === f
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Member</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Book</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Generated</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(fine => (
                <tr key={fine.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-800">{fine.user?.name || 'Unknown'}</p>
                    <p className="text-xs text-slate-400">{fine.user?.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">{fine.book?.title || 'Unknown'}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-lg font-bold text-slate-800">₹{fine.amount}</span>
                  </td>
                  <td className="px-6 py-4 text-center text-sm text-slate-600">{fine.generatedDate}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${fine.paid ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                      {fine.paid ? `Paid ${fine.paidDate}` : 'Unpaid'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {!fine.paid && (
                      <button
                        onClick={() => markPaid(fine.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-100 transition-colors mx-auto cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No fines found</p>
          </div>
        )}
      </div>
    </div>
  );
}
