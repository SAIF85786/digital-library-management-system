import { useMemo } from 'react';
import { useAuth } from '../../App';
import { bookStore, issuedStore, fineStore, bookingStore } from '../../store';
import { BookOpen, BookOpenCheck, DollarSign, CalendarClock, AlertTriangle, Clock } from 'lucide-react';

interface UserHomeProps {
  onNavigate: (page: string) => void;
}

export default function UserHome({ onNavigate }: UserHomeProps) {
  const { user } = useAuth();

  const stats = useMemo(() => {
    if (!user) return null;
    const issued = issuedStore.getByUser(user.id);
    const activeIssued = issued.filter(i => !i.returned);
    const fines = fineStore.getByUser(user.id);
    const unpaidFines = fines.filter(f => !f.paid);
    const totalFine = unpaidFines.reduce((sum, f) => sum + f.amount, 0);
    const bookings = bookingStore.getByUser(user.id);
    const pendingBookings = bookings.filter(b => b.status === 'pending');
    const notifiedBookings = pendingBookings.filter(b => b.notified);

    const today = new Date();
    const overdueBooks = activeIssued.filter(i => new Date(i.dueDate) < today);
    const dueSoon = activeIssued.filter(i => {
      const due = new Date(i.dueDate);
      const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 3;
    });

    return {
      activeIssued: activeIssued.length,
      totalIssued: issued.length,
      unpaidFines: unpaidFines.length,
      totalFine,
      pendingBookings: pendingBookings.length,
      notifiedBookings: notifiedBookings.length,
      overdueBooks: overdueBooks.length,
      dueSoon,
      activeBooks: activeIssued,
    };
  }, [user]);

  if (!stats || !user) return null;

  const cards = [
    { label: 'Books Issued', value: stats.activeIssued, sub: `${stats.totalIssued} total ever`, icon: <BookOpenCheck className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', page: 'mybooks' },
    { label: 'Overdue', value: stats.overdueBooks, sub: 'Books past due', icon: <AlertTriangle className="w-6 h-6" />, color: 'from-red-500 to-red-600', page: 'mybooks' },
    { label: 'Unpaid Fines', value: `₹${stats.totalFine}`, sub: `${stats.unpaidFines} fines`, icon: <DollarSign className="w-6 h-6" />, color: 'from-amber-500 to-amber-600', page: 'fines' },
    { label: 'Reservations', value: stats.pendingBookings, sub: stats.notifiedBookings > 0 ? `${stats.notifiedBookings} available now!` : 'Pending bookings', icon: <CalendarClock className="w-6 h-6" />, color: 'from-purple-500 to-purple-600', page: 'bookings' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Welcome, {user.name}!</h1>
        <p className="text-slate-500 mt-1">Here's your library activity summary</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        {cards.map((card, idx) => (
          <button
            key={idx}
            onClick={() => onNavigate(card.page)}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all text-left cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-lg mb-4`}>
              {card.icon}
            </div>
            <div className="text-3xl font-bold text-slate-800">{card.value}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">{card.label}</div>
            <div className="text-xs text-slate-400 mt-0.5">{card.sub}</div>
          </button>
        ))}
      </div>

      {/* Due Soon */}
      {stats.dueSoon.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-amber-800">Due Soon</h3>
          </div>
          <div className="space-y-2">
            {stats.dueSoon.map(item => {
              const book = bookStore.getById(item.bookId);
              const daysLeft = Math.ceil((new Date(item.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              return (
                <div key={item.id} className="flex items-center justify-between">
                  <p className="text-sm text-amber-800">{book?.title}</p>
                  <p className="text-xs text-amber-600 font-medium">
                    {daysLeft <= 0 ? 'Due today!' : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Books */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800">My Active Books</h3>
          <button
            onClick={() => onNavigate('catalogue')}
            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium cursor-pointer"
          >
            Browse More →
          </button>
        </div>
        {stats.activeBooks.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No books currently issued</p>
            <button
              onClick={() => onNavigate('catalogue')}
              className="mt-2 text-sm text-indigo-600 hover:text-indigo-500 font-medium cursor-pointer"
            >
              Browse catalogue
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {stats.activeBooks.map(item => {
              const book = bookStore.getById(item.bookId);
              const today = new Date();
              const dueDate = new Date(item.dueDate);
              const isOverdue = dueDate < today;
              const daysRemaining = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
              return (
                <div key={item.id} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{book?.title}</p>
                      <p className="text-xs text-slate-400">{book?.author}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-medium ${isOverdue ? 'text-red-500' : 'text-slate-500'}`}>
                      Due: {item.dueDate}
                    </p>
                    <p className={`text-xs ${isOverdue ? 'text-red-400' : 'text-slate-400'}`}>
                      {isOverdue ? `${Math.abs(daysRemaining)} days overdue` : `${daysRemaining} days left`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
