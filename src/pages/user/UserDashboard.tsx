import { useState, useMemo } from 'react';
import Sidebar from '../../components/Sidebar';
import { LayoutDashboard, BookCopy, BookOpenCheck, DollarSign, CalendarClock, MessageSquare, Search } from 'lucide-react';
import { useAuth } from '../../App';
import UserHome from './UserHome';
import UserCatalogue from './UserCatalogue';
import UserMyBooks from './UserMyBooks';
import UserFines from './UserFines';
import UserBookings from './UserBookings';
import UserContact from './UserContact';
import UserSearch from './UserSearch';
import { bookingStore } from '../../store';

export default function UserDashboard() {
  const { user } = useAuth();
  const [activePage, setActivePage] = useState('home');

  const notifiedBookings = useMemo(() => {
    if (!user) return 0;
    return bookingStore.getByUser(user.id).filter(b => b.status === 'pending' && b.notified).length;
  }, [activePage, user]);

  const menuItems = [
    { id: 'home', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'catalogue', label: 'Browse Catalogue', icon: <BookCopy className="w-5 h-5" /> },
    { id: 'search', label: 'Search Books', icon: <Search className="w-5 h-5" /> },
    { id: 'mybooks', label: 'My Books', icon: <BookOpenCheck className="w-5 h-5" /> },
    { id: 'fines', label: 'My Fines', icon: <DollarSign className="w-5 h-5" /> },
    { id: 'bookings', label: 'My Bookings', icon: <CalendarClock className="w-5 h-5" />, badge: notifiedBookings },
    { id: 'contact', label: 'Contact Admin', icon: <MessageSquare className="w-5 h-5" /> },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'home': return <UserHome onNavigate={setActivePage} />;
      case 'catalogue': return <UserCatalogue />;
      case 'search': return <UserSearch />;
      case 'mybooks': return <UserMyBooks />;
      case 'fines': return <UserFines />;
      case 'bookings': return <UserBookings />;
      case 'contact': return <UserContact />;
      default: return <UserHome onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar items={menuItems} activeItem={activePage} onItemClick={setActivePage} />
      <main className="flex-1 lg:ml-64">
        <div className="p-4 lg:p-8 pt-16 lg:pt-8">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
