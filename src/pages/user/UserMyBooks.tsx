import { useState, useMemo } from 'react';
import { useAuth } from '../../App';
import { issuedStore, bookStore } from '../../store';
import { BookOpen, RotateCcw, BookOpenCheck, Filter } from 'lucide-react';

export default function UserMyBooks() {
  const { user } = useAuth();
  const [issued, setIssued] = useState(() => user ? issuedStore.getByUser(user.id) : []);
  const [filter, setFilter] = useState<'active' | 'returned' | 'all'>('active');

  const enrichedIssued = useMemo(() => {
    const today = new Date();
    return issued.map(i => {
      const book = bookStore.getById(i.bookId);
      const isOverdue = !i.returned && new Date(i.dueDate) < today;
      const daysOverdue = isOverdue ? Math.ceil((today.getTime() - new Date(i.dueDate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
      const daysRemaining = !i.returned ? Math.ceil((new Date(i.dueDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      return { ...i, book, isOverdue, daysOverdue, daysRemaining };
    });
  }, [issued]);

  const filtered = useMemo(() => {
    return enrichedIssued.filter(i => {
      if (filter === 'active') return !i.returned;
      if (filter === 'returned') return i.returned;
      return true;
    }).sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  }, [enrichedIssued, filter]);

  const handleReturn = (issueId: string) => {
    const result = issuedStore.returnBook(issueId);
    if (typeof result === 'string') {
      alert(result);
    } else {
      if (result.fine > 0) {
        alert(`Book returned. A fine of ₹${result.fine} has been charged for late return.`);
      } else {
        alert('Book returned successfully!');
      }
      setIssued(user ? issuedStore.getByUser(user.id) : []);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">My Books</h1>
        <p className="text-slate-500 mt-1">Track your issued and returned books</p>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <Filter className="w-5 h-5 text-slate-400" />
        {(['active', 'returned', 'all'] as const).map(f => (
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

      <div className="space-y-3">
        {filtered.map(item => (
          <div key={item.id} className={`bg-white rounded-2xl border shadow-sm p-5 transition-all ${item.isOverdue ? 'border-red-200' : 'border-slate-100'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${
                item.returned ? 'bg-slate-100' : item.isOverdue ? 'bg-red-50' : 'bg-indigo-50'
              }`}>
                <BookOpen className={`w-6 h-6 ${item.returned ? 'text-slate-400' : item.isOverdue ? 'text-red-500' : 'text-indigo-600'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-800">{item.book?.title || 'Unknown'}</h3>
                <p className="text-sm text-slate-500">{item.book?.author}</p>
                <div className="flex items-center gap-4 mt-2 text-xs">
                  <span className="text-slate-400">Issued: {item.issueDate}</span>
                  <span className="text-slate-400">Due: {item.dueDate}</span>
                  {item.returned && <span className="text-slate-400">Returned: {item.returnDate}</span>}
                </div>
              </div>
              <div className="shrink-0 text-right">
                {item.returned ? (
                  <span className="px-3 py-1.5 bg-slate-100 text-slate-500 rounded-xl text-sm font-medium">Returned</span>
                ) : item.isOverdue ? (
                  <div>
                    <span className="block px-3 py-1 bg-red-50 text-red-500 rounded-lg text-xs font-medium mb-2">
                      {item.daysOverdue} days overdue (₹{item.daysOverdue * 5} fine)
                    </span>
                    <button
                      onClick={() => handleReturn(item.id)}
                      className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-400 transition-all text-sm font-medium cursor-pointer ml-auto"
                    >
                      <RotateCcw className="w-4 h-4" /> Return
                    </button>
                  </div>
                ) : (
                  <div>
                    <span className="block text-xs text-emerald-600 font-medium mb-2">{item.daysRemaining} days left</span>
                    <button
                      onClick={() => handleReturn(item.id)}
                      className="flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all text-sm font-medium cursor-pointer ml-auto"
                    >
                      <RotateCcw className="w-4 h-4" /> Return
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <BookOpenCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No books found</p>
        </div>
      )}
    </div>
  );
}
