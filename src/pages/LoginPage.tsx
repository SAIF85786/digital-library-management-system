import { useState } from 'react';
import { useAuth } from '../App';
import { BookOpen, User, Shield, Mail, Lock, UserPlus, LogIn } from 'lucide-react';

export default function LoginPage() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isRegister) {
      if (!name.trim()) { setError('Name is required'); return; }
      const err = register(name, email, password);
      if (err) setError(err);
    } else {
      const err = login(email, password);
      if (err) setError(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-5xl grid md:grid-cols-2 gap-0 bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
        {/* Left side - Branding */}
        <div className="hidden md:flex flex-col justify-center p-12 bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border-r border-white/10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Digital Library</h1>
              <p className="text-indigo-200 text-sm">Management System</p>
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
            Your Knowledge,<br />Organized & Accessible
          </h2>
          <p className="text-indigo-200 mb-10 leading-relaxed">
            Browse, issue, and manage books with our comprehensive library management platform. Track due dates, fines, and reservations all in one place.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-indigo-100">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <span>Browse & search extensive book catalogue</span>
            </div>
            <div className="flex items-center gap-3 text-indigo-100">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <span>Issue, return & reserve books online</span>
            </div>
            <div className="flex items-center gap-3 text-indigo-100">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <span>Admin panel for complete library control</span>
            </div>
          </div>

          <div className="mt-10 p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-indigo-200 text-sm font-medium mb-1">Demo Credentials</p>
            <p className="text-indigo-300 text-xs">Admin: admin@library.com / admin123</p>
            <p className="text-indigo-300 text-xs">User: aarav@email.com / pass123</p>
          </div>
        </div>

        {/* Right side - Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          {/* Mobile branding */}
          <div className="md:hidden flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Digital Library</h1>
              <p className="text-indigo-200 text-xs">Management System</p>
            </div>
          </div>

          <h3 className="text-2xl font-bold text-white mb-2">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h3>
          <p className="text-slate-400 mb-8">
            {isRegister ? 'Register to start using the library' : 'Sign in to your account'}
          </p>

          {error && (
            <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/40 cursor-pointer"
            >
              {isRegister ? (
                <><UserPlus className="w-5 h-5" /> Create Account</>
              ) : (
                <><LogIn className="w-5 h-5" /> Sign In</>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors cursor-pointer"
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register"}
            </button>
          </div>

          {/* Mobile demo credentials */}
          <div className="md:hidden mt-6 p-3 rounded-xl bg-white/5 border border-white/10">
            <p className="text-indigo-200 text-xs font-medium mb-1">Demo Credentials</p>
            <p className="text-indigo-300 text-xs">Admin: admin@library.com / admin123</p>
            <p className="text-indigo-300 text-xs">User: aarav@email.com / pass123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
