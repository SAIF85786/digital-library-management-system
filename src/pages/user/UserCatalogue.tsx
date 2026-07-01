import { useState, useMemo } from 'react';
import { useAuth } from '../../App';
import { bookStore, issuedStore, bookingStore } from '../../store';
import { Book } from '../../types';
import { BookOpen, BookPlus, CalendarPlus, Check, Filter } from 'lucide-react';

export default function UserCatalogue() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>(() => bookStore.getAll());
  const [selectedCategory, setSelectedCategory] = useState('');
  const [, setTick] = useState(0);

  const categories = useMemo(() => bookStore.getCategories(), [books]);

  const filtered = useMemo(() => {
    return books.filter(b => !selectedCategory || b.category === selectedCategory);
  }, [books, selectedCategory]);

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
      alert('Book reserved! You will be notified when it becomes available.');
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
        <h1 className="text-3xl font-bold text-slate-800">Book Catalogue</h1>
        <p className="text-slate-500 mt-1">Browse books by category</p>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-5 h-5 text-slate-400" />
          <span className="text-sm font-medium text-slate-600">Filter by Category:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              !selectedCategory
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
            }`}
          >
            All ({books.length})
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
              }`}
            >
              {cat} ({books.filter(b => b.category === cat).length})
            </button>
          ))}
        </div>
      </div>

      {/* Book Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(book => {
          const alreadyIssued = isAlreadyIssued(book.id);
          const hasBooking = hasActiveBooking(book.id);
          return (
            <div key={book.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-all">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-20 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-800 line-clamp-2 leading-tight">{book.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">{book.author}</p>
                  <span className="inline-block mt-2 px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-medium">{book.category}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 mb-4">
                <div>
                  <span className="text-xs text-slate-400">ISBN</span>
                  <p className="text-xs text-slate-600">{book.isbn}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Available</span>
                  <p className={`text-sm font-bold ${book.available > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {book.available} / {book.quantity}
                  </p>
                </div>
              </div>

              {/* Action */}
              {alreadyIssued ? (
                <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 rounded-xl text-emerald-600 text-sm font-medium">
                  <Check className="w-4 h-4" /> Already Issued
                </div>
              ) : book.available > 0 ? (
                <button
                  onClick={() => issueBook(book.id)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all text-sm font-medium cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  <BookPlus className="w-4 h-4" /> Issue Book
                </button>
              ) : hasBooking ? (
                <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 rounded-xl text-amber-600 text-sm font-medium">
                  <CalendarPlus className="w-4 h-4" /> Reserved
                </div>
              ) : (
                <button
                  onClick={() => reserveBook(book.id)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 text-white rounded-xl hover:bg-amber-400 transition-all text-sm font-medium cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4" /> Reserve (Advance Book)
                </button>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No books in this category</p>
        </div>
      )}
    </div>
  );
}
