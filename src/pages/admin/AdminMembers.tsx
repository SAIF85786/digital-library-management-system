import { useState, useMemo } from 'react';
import { userStore, issuedStore, fineStore } from '../../store';
import { User } from '../../types';
import { Search, UserCheck, UserX, Users } from 'lucide-react';

export default function AdminMembers() {
  const [users, setUsers] = useState<User[]>(() => userStore.getAll().filter(u => u.role === 'user'));
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return users.filter(u =>
      !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  const getMemberStats = (userId: string) => {
    const issued = issuedStore.getByUser(userId);
    const activeIssued = issued.filter(i => !i.returned).length;
    const totalIssued = issued.length;
    const fines = fineStore.getByUser(userId);
    const unpaidFines = fines.filter(f => !f.paid).reduce((sum, f) => sum + f.amount, 0);
    return { activeIssued, totalIssued, unpaidFines };
  };

  const toggleActive = (userId: string) => {
    userStore.toggleActive(userId);
    setUsers(userStore.getAll().filter(u => u.role === 'user'));
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Members</h1>
        <p className="text-slate-500 mt-1">{users.length} registered members</p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search members by name or email..."
          className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Member</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Registered</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Issues</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Issues</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Unpaid Fines</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => {
                const stats = getMemberStats(user.id);
                return (
                  <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{user.name}</p>
                          <p className="text-sm text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{user.registeredDate}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600 text-sm font-semibold">
                        {stats.activeIssued}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-slate-600">{stats.totalIssued}</td>
                    <td className="px-6 py-4 text-center">
                      {stats.unpaidFines > 0 ? (
                        <span className="text-red-500 font-semibold text-sm">₹{stats.unpaidFines}</span>
                      ) : (
                        <span className="text-emerald-500 text-sm">₹0</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                        {user.active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => toggleActive(user.id)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${user.active ? 'hover:bg-red-50 text-red-400' : 'hover:bg-emerald-50 text-emerald-500'}`}
                        title={user.active ? 'Disable account' : 'Enable account'}
                      >
                        {user.active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No members found</p>
          </div>
        )}
      </div>
    </div>
  );
}
