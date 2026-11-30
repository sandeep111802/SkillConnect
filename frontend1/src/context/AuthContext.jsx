import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { loginAdmin, loginUser, registerUser, STORAGE_KEY } from '../api/client.js';

const AuthContext = createContext(null);

function loadUser() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const saveSession = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setUser(data);
    return data;
  };

  const login = useCallback(async (credentials) => saveSession(await loginUser(credentials)), []);
  const adminLogin = useCallback(async (credentials) => saveSession(await loginAdmin(credentials)), []);
  const register = useCallback(async (details) => saveSession(await registerUser(details)), []);
  // Keep the stored session in step with profile changes (for example a new name)
  const updateUser = useCallback((changes) => {
    setUser((current) => {
      const next = { ...current, ...changes };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, login, adminLogin, register, updateUser, logout }),
    [user, login, adminLogin, register, updateUser, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
