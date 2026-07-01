import { useMemo } from 'react';
import { bookStore, userStore, issuedStore, fineStore, messageStore, bookingStore } from '../../store';
import { BookOpen, Users, BookOpenCheck, DollarSign, AlertTriangle, MessageSquare, TrendingUp, CalendarClock } from 'lucide-react';

interface AdminHomeProps {
  onNavigate: (page: string) => void;
}

export default function AdminHome({ onNavigate }: AdminHomeProps) {
  const stats = useMemo(() => {
    const books = bookStore.getAll();
    const users = userStore.getAll().filter(u => u.role === 'user');
    const issued = issuedStore.getAll();
    const activeIssued = issued.filter(i => !i.returned);
    const fines = fineStore.getAll();
    const unpaidFines = fines.filter(f => !f.paid);
    const messages = messageStore.getAll();
    const unreadMessages = messages.filter(m => !m.read);
    const bookings = bookingStore.getAll();
    const pendingBookings = bookings.filter(b => b.status === 'pending');

    const today = new Date();
    const overdueBooks = activeIssued.filter(i => new Date(i.dueDate) < today);

    const totalFineAmount = unpaidFines.reduce((sum, f) => sum + f.amount, 0);

    return {
      totalBooks: books.length,
      totalCopies: books.reduce((sum, b) => sum + b.quantity, 0),
      availableCopies: books.reduce((sum, b) => sum + b.available, 0),
      totalMembers: users.length,
      activeIssued: activeIssued.length,
      overdueBooks: overdueBooks.length,
      unpaidFines: unpaidFines.length,
      totalFineAmount,
      unreadMessages: unreadMessages.length,
      pendingBookings: pendingBookings.length,
      categories: bookStore.getCategories().length,
    };
  }, []);

  const cards = [
    { label: 'Total Books', value: stats.totalBooks, sub: `${stats.totalCopies} copies total`, icon: <BookOpen className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', page: 'books' },
    { label: 'Registered Members', value: stats.totalMembers, sub: 'Active accounts', icon: <Users className="w-6 h-6" />, color: 'from-emerald-500 to-emerald-600', page: 'members' },
    { label: 'Currently Issued', value: stats.activeIssued, sub: `${stats.availableCopies} copies available`, icon: <BookOpenCheck className="w-6 h-6" />, color: 'from-purple-500 to-purple-600', page: 'issued' },
    { label: 'Overdue Books', value: stats.overdueBooks, sub: 'Past due date', icon: <AlertTriangle className="w-6 h-6" />, color: 'from-red-500 to-red-600', page: 'issued' },
    { label: 'Unpaid Fines', value: stats.unpaidFines, sub: `₹${stats.totalFineAmount} total`, icon: <DollarSign className="w-6 h-6" />, color: 'from-amber-500 to-amber-600', page: 'fines' },
    { label: 'Pending Bookings', value: stats.pendingBookings, sub: 'Advance reservations', icon: <CalendarClock className="w-6 h-6" />, color: 'from-cyan-500 to-cyan-600', page: 'bookings' },
    { label: 'Unread Messages', value: stats.unreadMessages, sub: 'From members', icon: <MessageSquare className="w-6 h-6" />, color: 'from-pink-500 to-pink-600', page: 'messages' },
    { label: 'Categories', value: stats.categories, sub: 'Book categories', icon: <TrendingUp className="w-6 h-6" />, color: 'from-indigo-500 to-indigo-600', page: 'books' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Overview of your library management system</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {cards.map((card, idx) => (
          <button
            key={idx}
            onClick={() => onNavigate(card.page)}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-lg`}>
                {card.icon}
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-800">{card.value}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">{card.label}</div>
            <div className="text-xs text-slate-400 mt-0.5">{card.sub}</div>
          </button>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentIssued />
        <RecentOverdue />
      </div>
    </div>
  );
}

function RecentIssued() {
  const recentIssued = useMemo(() => {
    const issued = issuedStore.getAll().filter(i => !i.returned).slice(-5).reverse();
    return issued.map(i => ({
      ...i,
      book: bookStore.getById(i.bookId),
      user: userStore.getById(i.userId),
    }));
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Recently Issued</h3>
      <div className="space-y-3">
        {recentIssued.length === 0 ? (
          <p className="text-slate-400 text-sm">No active issues</p>
        ) : (
          recentIssued.map(item => (
            <div key={item.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
              <div>
                <p className="text-sm font-medium text-slate-700">{item.book?.title || 'Unknown'}</p>
                <p className="text-xs text-slate-400">By {item.user?.name || 'Unknown'}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Due: {item.dueDate}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function RecentOverdue() {
  const overdueItems = useMemo(() => {
    const today = new Date();
    const issued = issuedStore.getAll().filter(i => !i.returned && new Date(i.dueDate) < today);
    return issued.map(i => {
      const daysOverdue = Math.ceil((today.getTime() - new Date(i.dueDate).getTime()) / (1000 * 60 * 60 * 24));
      return {
        ...i,
        book: bookStore.getById(i.bookId),
        user: userStore.getById(i.userId),
        daysOverdue,
        estimatedFine: daysOverdue * 5,
      };
    }).sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Overdue Books</h3>
      <div className="space-y-3">
        {overdueItems.length === 0 ? (
          <p className="text-slate-400 text-sm">No overdue books 🎉</p>
        ) : (
          overdueItems.map(item => (
            <div key={item.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
              <div>
                <p className="text-sm font-medium text-slate-700">{item.book?.title || 'Unknown'}</p>
                <p className="text-xs text-slate-400">{item.user?.name || 'Unknown'}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-red-500 font-medium">{item.daysOverdue} days overdue</p>
                <p className="text-xs text-slate-400">Est. fine: ₹{item.estimatedFine}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
