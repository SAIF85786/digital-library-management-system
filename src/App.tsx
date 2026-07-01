import { useState, createContext, useContext, useCallback } from 'react';
import { User } from './types';
import { userStore } from './store';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserDashboard from './pages/user/UserDashboard';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => string | null;
  register: (name: string, email: string, password: string) => string | null;
  logout: () => void;
  refreshUser: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => null,
  register: () => null,
  logout: () => {},
  refreshUser: () => {},
});

export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('lib_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = useCallback((email: string, password: string): string | null => {
    const result = userStore.login(email, password);
    if (result) {
      setUser(result);
      sessionStorage.setItem('lib_current_user', JSON.stringify(result));
      return null;
    }
    return 'Invalid email or password';
  }, []);

  const register = useCallback((name: string, email: string, password: string): string | null => {
    const result = userStore.register(name, email, password);
    if (typeof result === 'string') return result;
    setUser(result);
    sessionStorage.setItem('lib_current_user', JSON.stringify(result));
    return null;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('lib_current_user');
  }, []);

  const refreshUser = useCallback(() => {
    if (user) {
      const updated = userStore.getById(user.id);
      if (updated) {
        setUser(updated);
        sessionStorage.setItem('lib_current_user', JSON.stringify(updated));
      }
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshUser }}>
      <div className="min-h-screen bg-slate-50">
        {!user ? (
          <LoginPage />
        ) : user.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <UserDashboard />
        )}
      </div>
    </AuthContext.Provider>
  );
}
