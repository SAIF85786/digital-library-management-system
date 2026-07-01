import { useState, useMemo } from 'react';
import { useAuth } from '../../App';
import { bookStore, issuedStore, bookingStore } from '../../store';
import { Book } from '../../types';
import { Search, BookOpen, BookPlus, CalendarPlus, Check } from 'lucide-react';

export default function UserSearch() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState<Book[]>(() => bookStore.getAll());
  const [, setTick] = useState(0);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return books.filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q)
    );
  }, [books, query]);

  const issueBook = (bookId: string) => {
    if (!user) return;
    const result = issuedStore.issue(bookId, user.id);
    if (typeof result === 'string') {
      alert(result);
    } else {
      alert('Book issued successfully! Due date: ' + result.dueDate);
      setBooks(bookStore.getAll());
      setTick(t => t + 1);
    }
  };

  const reserveBook = (bookId: string) => {
    if (!user) return;
    const result = bookingStore.create(bookId, user.id);
    if (typeof result === 'string') {
      alert(result);
    } else {
      alert('Book reserved! You will be notified when available.');
      setTick(t => t + 1);
    }
  };

  const isAlreadyIssued = (bookId: string) => {
    if (!user) return false;
    return issuedStore.getByUser(user.id).some(i => i.bookId === bookId && !i.returned);
  };

  const hasActiveBooking = (bookId: string) => {
    if (!user) return false;
    return bookingStore.getByUser(user.id).some(b => b.bookId === bookId && b.status === 'pending');
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Search Books</h1>
        <p className="text-slate-500 mt-1">Search by title or author name</p>
      </div>

      <div className="relative mb-8 max-w-2xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Type a book title or author name..."
          className="w-full pl-13 pr-4 py-4 bg-white border-2 border-slate-200 rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
          autoFocus
        />
      </div>

      {query.trim() && (
        <p className="text-sm text-slate-500 mb-4">{results.length} result{results.length !== 1 ? 's' : ''} found for "{query}"</p>
      )}

      <div className="space-y-3">
        {results.map(book => {
          const alreadyIssued = isAlreadyIssued(book.id);
          const hasBooking = hasActiveBooking(book.id);
          return (
            <div key={book.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800">{book.title}</h3>
                  <p className="text-sm text-slate-500">{book.author}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-xs font-medium">{book.category}</span>
                    <span className="text-xs text-slate-400">ISBN: {book.isbn}</span>
                    <span className={`text-xs font-medium ${book.available > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {book.available} available
                    </span>
                  </div>
                </div>
                <div className="shrink-0">
                  {alreadyIssued ? (
                    <span className="flex items-center gap-1 px-3 py-2 bg-emerald-50 rounded-xl text-emerald-600 text-sm font-medium">
                      <Check className="w-4 h-4" /> Issued
                    </span>
                  ) : book.available > 0 ? (
                    <button
                      onClick={() => issueBook(book.id)}
                      className="flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all text-sm font-medium cursor-pointer"
                    >
                      <BookPlus className="w-4 h-4" /> Issue
                    </button>
                  ) : hasBooking ? (
                    <span className="flex items-center gap-1 px-3 py-2 bg-amber-50 rounded-xl text-amber-600 text-sm font-medium">
                      <CalendarPlus className="w-4 h-4" /> Reserved
                    </span>
                  ) : (
                    <button
                      onClick={() => reserveBook(book.id)}
                      className="flex items-center gap-1 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-400 transition-all text-sm font-medium cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4" /> Reserve
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {query.trim() && results.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No books found matching your search</p>
        </div>
      )}

      {!query.trim() && (
        <div className="text-center py-16 text-slate-400">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">Start typing to search for books</p>
          <p className="text-sm mt-1">Search by book title or author name</p>
        </div>
      )}
    </div>
  );
}
