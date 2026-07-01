import { useState, useMemo } from 'react';
import { issuedStore, bookStore, userStore } from '../../store';
import { Search, BookOpenCheck, Filter } from 'lucide-react';

export default function AdminIssued() {
  const [issued, setIssued] = useState(() => issuedStore.getAll());
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'returned' | 'overdue'>('all');
  const [, setTick] = useState(0);

  const enrichedIssued = useMemo(() => {
    const today = new Date();
    return issued.map(i => {
      const book = bookStore.getById(i.bookId);
      const user = userStore.getById(i.userId);
      const isOverdue = !i.returned && new Date(i.dueDate) < today;
      const daysOverdue = isOverdue ? Math.ceil((today.getTime() - new Date(i.dueDate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
      return { ...i, book, user, isOverdue, daysOverdue };
    });
  }, [issued]);

  const filtered = useMemo(() => {
    return enrichedIssued.filter(i => {
      const matchesSearch = !search ||
        i.book?.title.toLowerCase().includes(search.toLowerCase()) ||
        i.user?.name.toLowerCase().includes(search.toLowerCase());
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && !i.returned) ||
        (filter === 'returned' && i.returned) ||
        (filter === 'overdue' && i.isOverdue);
      return matchesSearch && matchesFilter;
    }).sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  }, [enrichedIssued, search, filter]);

  const handleReturn = (issueId: string) => {
    const result = issuedStore.returnBook(issueId);
    if (typeof result === 'string') {
      alert(result);
    } else {
      if (result.fine > 0) {
        alert(`Book returned. Fine of ₹${result.fine} has been generated for late return.`);
      } else {
        alert('Book returned successfully!');
      }
      setIssued(issuedStore.getAll());
      setTick(t => t + 1);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Issued Books</h1>
        <p className="text-slate-500 mt-1">Track all book issues and returns</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by book title or member name..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-slate-400" />
          {(['all', 'active', 'returned', 'overdue'] as const).map(f => (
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
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Book</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Member</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Issue Date</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Due Date</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-800">{item.book?.title || 'Unknown'}</p>
                    <p className="text-xs text-slate-400">{item.book?.author}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">{item.user?.name || 'Unknown'}</p>
                    <p className="text-xs text-slate-400">{item.user?.email}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{item.issueDate}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{item.dueDate}</td>
                  <td className="px-6 py-4 text-center">
                    {item.returned ? (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                        Returned {item.returnDate}
                      </span>
                    ) : item.isOverdue ? (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-500">
                        Overdue ({item.daysOverdue}d)
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {!item.returned && (
                      <button
                        onClick={() => handleReturn(item.id)}
                        className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors cursor-pointer"
                      >
                        Return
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
            <BookOpenCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No records found</p>
          </div>
        )}
      </div>
    </div>
  );
}
