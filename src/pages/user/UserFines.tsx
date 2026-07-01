import { useMemo } from 'react';
import { useAuth } from '../../App';
import { fineStore, bookStore, issuedStore } from '../../store';
import { DollarSign } from 'lucide-react';

export default function UserFines() {
  const { user } = useAuth();

  const fines = useMemo(() => {
    if (!user) return [];
    return fineStore.getByUser(user.id).map(f => {
      const issuedRecord = issuedStore.getAll().find(i => i.id === f.issuedBookId);
      const book = issuedRecord ? bookStore.getById(issuedRecord.bookId) : null;
      return { ...f, book, issuedRecord };
    }).sort((a, b) => new Date(b.generatedDate).getTime() - new Date(a.generatedDate).getTime());
  }, [user]);

  const totalUnpaid = fines.filter(f => !f.paid).reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = fines.filter(f => f.paid).reduce((sum, f) => sum + f.amount, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">My Fines</h1>
        <p className="text-slate-500 mt-1">Overdue fines are charged at ₹5 per day</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-sm text-slate-500">Total Fines</p>
          <p className="text-2xl font-bold text-slate-800">₹{totalUnpaid + totalPaid}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-sm text-slate-500">Outstanding</p>
          <p className="text-2xl font-bold text-red-500">₹{totalUnpaid}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <p className="text-sm text-slate-500">Paid</p>
          <p className="text-2xl font-bold text-emerald-600">₹{totalPaid}</p>
        </div>
      </div>

      <div className="space-y-3">
        {fines.map(fine => (
          <div key={fine.id} className={`bg-white rounded-2xl border shadow-sm p-5 ${fine.paid ? 'border-slate-100' : 'border-red-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${fine.paid ? 'bg-emerald-50' : 'bg-red-50'}`}>
                  <DollarSign className={`w-6 h-6 ${fine.paid ? 'text-emerald-600' : 'text-red-500'}`} />
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{fine.book?.title || 'Unknown Book'}</p>
                  <p className="text-sm text-slate-400">Generated on {fine.generatedDate}</p>
                  {fine.paid && <p className="text-xs text-emerald-500">Paid on {fine.paidDate}</p>}
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-slate-800">₹{fine.amount}</p>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${fine.paid ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                  {fine.paid ? 'Paid' : 'Unpaid'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {fines.length === 0 && (
        <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-slate-100">
          <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No fines! Keep it up 🎉</p>
        </div>
      )}
    </div>
  );
}
