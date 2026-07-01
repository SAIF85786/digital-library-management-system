import { useState, useMemo } from 'react';
import Sidebar from '../../components/Sidebar';
import { LayoutDashboard, BookCopy, Users, BookOpenCheck, DollarSign, MessageSquare, CalendarClock } from 'lucide-react';
import AdminHome from './AdminHome';
import AdminBooks from './AdminBooks';
import AdminMembers from './AdminMembers';
import AdminIssued from './AdminIssued';
import AdminFines from './AdminFines';
import AdminMessages from './AdminMessages';
import AdminBookings from './AdminBookings';
import { messageStore } from '../../store';

export default function AdminDashboard() {
  const [activePage, setActivePage] = useState('home');

  const unreadMessages = useMemo(() => messageStore.getAll().filter(m => !m.read).length, [activePage]);

  const menuItems = [
    { id: 'home', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'books', label: 'Manage Books', icon: <BookCopy className="w-5 h-5" /> },
    { id: 'members', label: 'Members', icon: <Users className="w-5 h-5" /> },
    { id: 'issued', label: 'Issued Books', icon: <BookOpenCheck className="w-5 h-5" /> },
    { id: 'bookings', label: 'Advance Bookings', icon: <CalendarClock className="w-5 h-5" /> },
    { id: 'fines', label: 'Fine Management', icon: <DollarSign className="w-5 h-5" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-5 h-5" />, badge: unreadMessages },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'home': return <AdminHome onNavigate={setActivePage} />;
      case 'books': return <AdminBooks />;
      case 'members': return <AdminMembers />;
      case 'issued': return <AdminIssued />;
      case 'bookings': return <AdminBookings />;
      case 'fines': return <AdminFines />;
      case 'messages': return <AdminMessages />;
      default: return <AdminHome onNavigate={setActivePage} />;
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
