import { useState, useMemo } from 'react';
import { useAuth } from '../../App';
import { bookingStore, bookStore, issuedStore } from '../../store';
import { CalendarClock, X, BookPlus, Bell } from 'lucide-react';

export default function UserBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(() => user ? bookingStore.getByUser(user.id) : []);
  const [, setTick] = useState(0);

  const enrichedBookings = useMemo(() => {
    return bookings.map(b => ({
      ...b,
      book: bookStore.getById(b.bookId),
    })).sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
  }, [bookings]);

  const handleCancel = (bookingId: string) => {
    bookingStore.cancel(bookingId);
    setBookings(user ? bookingStore.getByUser(user.id) : []);
  };

  const handleIssue = (bookId: string, bookingId: string) => {
    if (!user) return;
    const result = issuedStore.issue(bookId, user.id);
    if (typeof result === 'string') {
      alert(result);
    } else {
      bookingStore.fulfill(bookingId);
      alert('Book issued successfully! Due date: ' + result.dueDate);
      setBookings(user ? bookingStore.getByUser(user.id) : []);
      setTick(t => t + 1);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">My Bookings</h1>
        <p className="text-slate-500 mt-1">Your advance book reservations</p>
      </div>

      <div className="space-y-3">
        {enrichedBookings.map(booking => (
          <div key={booking.id} className={`bg-white rounded-2xl border shadow-sm p-5 transition-all ${
            booking.notified && booking.status === 'pending' ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-100'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${
                booking.status === 'pending' 
                  ? booking.notified ? 'bg-emerald-100' : 'bg-amber-50'
                  : booking.status === 'fulfilled' ? 'bg-blue-50' : 'bg-slate-100'
              }`}>
                {booking.notified && booking.status === 'pending' ? (
                  <Bell className="w-6 h-6 text-emerald-600" />
                ) : (
                  <CalendarClock className={`w-6 h-6 ${
                    booking.status === 'pending' ? 'text-amber-600' :
                    booking.status === 'fulfilled' ? 'text-blue-600' : 'text-slate-400'
                  }`} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-800">{booking.book?.title || 'Unknown'}</h3>
                <p className="text-sm text-slate-500">{booking.book?.author}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-xs text-slate-400">Reserved: {booking.bookingDate}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    booking.status === 'pending'
                      ? booking.notified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-50 text-amber-600'
                      : booking.status === 'fulfilled' ? 'bg-blue-50 text-blue-600'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {booking.notified && booking.status === 'pending' ? '📢 Available Now!' : booking.status}
                  </span>
                </div>
              </div>
              <div className="shrink-0 flex gap-2">
                {booking.status === 'pending' && booking.notified && booking.book && booking.book.available > 0 && (
                  <button
                    onClick={() => handleIssue(booking.bookId, booking.id)}
                    className="flex items-center gap-1 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 transition-all text-sm font-medium cursor-pointer"
                  >
                    <BookPlus className="w-4 h-4" /> Issue Now
                  </button>
                )}
                {booking.status === 'pending' && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    className="flex items-center gap-1 px-4 py-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all text-sm font-medium cursor-pointer"
                  >
                    <X className="w-4 h-4" /> Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {enrichedBookings.length === 0 && (
        <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-slate-100">
          <CalendarClock className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No bookings yet</p>
          <p className="text-sm mt-1">Reserve unavailable books from the catalogue</p>
        </div>
      )}
    </div>
  );
}
