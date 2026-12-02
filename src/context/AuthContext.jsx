import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { demoUsers } from '../data/mockData';
import { readJSON, writeJSON, removeKey } from '../utils/storage';

const AuthContext = createContext(null);
const USER_KEY = 'medicare_user';
const REGISTERED_KEY = 'medicare_registered_users';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = readJSON(USER_KEY, null);
    if (stored) setUser(stored);
    setLoading(false);
  }, []);

  const login = useCallback((email, password) => {
    const account = Object.values(demoUsers).find(
      (u) => u.email === email && u.password === password
    );

    if (account) {
      const userData = { ...account };
      delete userData.password;
      setUser(userData);
      writeJSON(USER_KEY, userData);
      return { success: true, user: userData };
    }

    const registeredUsers = readJSON(REGISTERED_KEY, []);
    const registered = (Array.isArray(registeredUsers) ? registeredUsers : []).find(
      (u) => u.email === email && u.password === password
    );

    if (registered) {
      const userData = { ...registered };
      delete userData.password;
      setUser(userData);
      writeJSON(USER_KEY, userData);
      return { success: true, user: userData };
    }

    return { success: false, error: 'Invalid email or password' };
  }, []);

  const register = useCallback((userData) => {
    const registeredUsers = readJSON(REGISTERED_KEY, []);
    const list = Array.isArray(registeredUsers) ? registeredUsers : [];

    const allUsers = [...Object.values(demoUsers), ...list];
    if (allUsers.some((u) => u.email === userData.email)) {
      return { success: false, error: 'Email already registered' };
    }

    const newUser = {
      id: `patient-${Date.now()}`,
      role: 'patient',
      ...userData,
    };

    list.push(newUser);
    writeJSON(REGISTERED_KEY, list);

    const safeUser = { ...newUser };
    delete safeUser.password;
    setUser(safeUser);
    writeJSON(USER_KEY, safeUser);

    return { success: true, user: safeUser };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    removeKey(USER_KEY);
  }, []);

  const updateProfile = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updatedUser = { ...prev, ...updates };
      writeJSON(USER_KEY, updatedUser);
      // Persist for registered users too, so the change survives re-login.
      const registeredUsers = readJSON(REGISTERED_KEY, []);
      if (Array.isArray(registeredUsers)) {
        const idx = registeredUsers.findIndex((u) => u.id === prev.id);
        if (idx >= 0) {
          const next = [...registeredUsers];
          next[idx] = { ...next[idx], ...updates };
          writeJSON(REGISTERED_KEY, next);
        }
      }
      return updatedUser;
    });
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateProfile }),
    [user, loading, login, register, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
