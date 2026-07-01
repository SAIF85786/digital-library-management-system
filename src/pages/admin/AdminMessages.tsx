import { useState, useMemo } from 'react';
import { messageStore } from '../../store';
import { MessageSquare, Eye, Mail, MailOpen } from 'lucide-react';

export default function AdminMessages() {
  const [messages, setMessages] = useState(() => messageStore.getAll());
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return messages.filter(m => {
      if (filter === 'unread') return !m.read;
      if (filter === 'read') return m.read;
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [messages, filter]);

  const markRead = (msgId: string) => {
    messageStore.markRead(msgId);
    setMessages(messageStore.getAll());
    setSelectedMessage(msgId);
  };

  const selectedMsg = messages.find(m => m.id === selectedMessage);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Messages</h1>
        <p className="text-slate-500 mt-1">{messages.filter(m => !m.read).length} unread messages</p>
      </div>

      <div className="flex gap-2 mb-6">
        {(['all', 'unread', 'read'] as const).map(f => (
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Message list */}
        <div className="lg:col-span-1 space-y-3">
          {filtered.map(msg => (
            <button
              key={msg.id}
              onClick={() => markRead(msg.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                selectedMessage === msg.id
                  ? 'bg-indigo-50 border-indigo-200'
                  : msg.read
                  ? 'bg-white border-slate-100 hover:border-slate-200'
                  : 'bg-white border-slate-100 hover:border-indigo-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${msg.read ? 'bg-slate-100' : 'bg-indigo-100'}`}>
                  {msg.read ? <MailOpen className="w-4 h-4 text-slate-400" /> : <Mail className="w-4 h-4 text-indigo-600" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium truncate ${msg.read ? 'text-slate-600' : 'text-slate-800'}`}>{msg.name}</p>
                    {!msg.read && <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0"></span>}
                  </div>
                  <p className="text-sm text-slate-700 font-medium truncate">{msg.subject}</p>
                  <p className="text-xs text-slate-400 mt-1">{msg.date}</p>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No messages</p>
            </div>
          )}
        </div>

        {/* Message detail */}
        <div className="lg:col-span-2">
          {selectedMsg ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                  {selectedMsg.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{selectedMsg.name}</p>
                  <p className="text-sm text-slate-400">{selectedMsg.email}</p>
                </div>
                <span className="ml-auto text-sm text-slate-400">{selectedMsg.date}</span>
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">{selectedMsg.subject}</h3>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{selectedMsg.message}</p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
              <Eye className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-slate-400">Select a message to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
