import { useState, useMemo } from 'react';
import { bookingStore, bookStore, userStore } from '../../store';
import { CalendarClock, Check, X } from 'lucide-react';

export default function AdminBookings() {
  const [bookings, setBookings] = useState(() => bookingStore.getAll());
  const [filter, setFilter] = useState<'all' | 'pending' | 'fulfilled' | 'cancelled'>('all');

  const enrichedBookings = useMemo(() => {
    return bookings.map(b => ({
      ...b,
      book: bookStore.getById(b.bookId),
      user: userStore.getById(b.userId),
    }));
  }, [bookings]);

  const filtered = useMemo(() => {
    return enrichedBookings.filter(b => {
      if (filter === 'all') return true;
      return b.status === filter;
    }).sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
  }, [enrichedBookings, filter]);

  const handleFulfill = (bookingId: string) => {
    bookingStore.fulfill(bookingId);
    setBookings(bookingStore.getAll());
  };

  const handleCancel = (bookingId: string) => {
    bookingStore.cancel(bookingId);
    setBookings(bookingStore.getAll());
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Advance Bookings</h1>
        <p className="text-slate-500 mt-1">Manage advance book reservations</p>
      </div>

      <div className="flex gap-2 mb-6">
        {(['all', 'pending', 'fulfilled', 'cancelled'] as const).map(f => (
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

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Book</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Member</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Booking Date</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Available</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(booking => (
                <tr key={booking.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-800">{booking.book?.title || 'Unknown'}</p>
                    <p className="text-xs text-slate-400">{booking.book?.author}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">{booking.user?.name || 'Unknown'}</p>
                    <p className="text-xs text-slate-400">{booking.user?.email}</p>
                  </td>
                  <td className="px-6 py-4 text-center text-sm text-slate-600">{booking.bookingDate}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`font-semibold ${(booking.book?.available || 0) > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {booking.book?.available || 0}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                      booking.status === 'fulfilled' ? 'bg-emerald-50 text-emerald-600' :
                      'bg-red-50 text-red-500'
                    }`}>
                      {booking.status}
                      {booking.notified && booking.status === 'pending' && ' • Available!'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {booking.status === 'pending' && (
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleFulfill(booking.id)}
                          className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                          title="Mark Fulfilled"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleCancel(booking.id)}
                          className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <CalendarClock className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No bookings found</p>
          </div>
        )}
      </div>
    </div>
  );
}
