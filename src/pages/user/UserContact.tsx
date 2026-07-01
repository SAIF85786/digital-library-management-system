import { useState } from 'react';
import { useAuth } from '../../App';
import { messageStore } from '../../store';
import { Send, MessageSquare, Check } from 'lucide-react';

export default function UserContact() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    messageStore.add({
      userId: user.id,
      name: user.name,
      email: user.email,
      subject,
      message,
    });
    setSent(true);
    setSubject('');
    setMessage('');
    setTimeout(() => setSent(false), 3000);
  };

  const myMessages = user ? messageStore.getAll().filter(m => m.userId === user.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Contact Admin</h1>
        <p className="text-slate-500 mt-1">Send a message or query to the library admin</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Form */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Send a Message</h3>

          {sent && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
              <Check className="w-4 h-4" /> Message sent successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Your Name</label>
              <input
                type="text"
                value={user?.name || ''}
                disabled
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Your Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                required
                placeholder="What is your query about?"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                required
                rows={5}
                placeholder="Describe your query or suggestion..."
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all font-medium cursor-pointer shadow-lg shadow-indigo-600/20"
            >
              <Send className="w-5 h-5" /> Send Message
            </button>
          </form>
        </div>

        {/* Message History */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4">My Messages</h3>
          <div className="space-y-3">
            {myMessages.map(msg => (
              <div key={msg.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-slate-800">{msg.subject}</h4>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${msg.read ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    {msg.read ? 'Read' : 'Unread'}
                  </span>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2">{msg.message}</p>
                <p className="text-xs text-slate-400 mt-2">{msg.date}</p>
              </div>
            ))}
            {myMessages.length === 0 && (
              <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-slate-100">
                <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No messages sent yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
