import { createContext, useContext, useState, useEffect } from 'react';
import { demoUsers } from '../data/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('medicare_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('medicare_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    // Check demo accounts
    const account = Object.values(demoUsers).find(
      (u) => u.email === email && u.password === password
    );

    if (account) {
      const userData = { ...account };
      delete userData.password;
      setUser(userData);
      localStorage.setItem('medicare_user', JSON.stringify(userData));
      return { success: true, user: userData };
    }

    // Check registered users in localStorage
    const registeredUsers = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
    const registered = registeredUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (registered) {
      const userData = { ...registered };
      delete userData.password;
      setUser(userData);
      localStorage.setItem('medicare_user', JSON.stringify(userData));
      return { success: true, user: userData };
    }

    return { success: false, error: 'Invalid email or password' };
  };

  const register = (userData) => {
    const registeredUsers = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');

    // Check if email already exists
    const allUsers = [...Object.values(demoUsers), ...registeredUsers];
    if (allUsers.some((u) => u.email === userData.email)) {
      return { success: false, error: 'Email already registered' };
    }

    const newUser = {
      id: `patient-${Date.now()}`,
      role: 'patient',
      ...userData,
    };

    registeredUsers.push(newUser);
    localStorage.setItem('medicare_registered_users', JSON.stringify(registeredUsers));

    const safeUser = { ...newUser };
    delete safeUser.password;
    setUser(safeUser);
    localStorage.setItem('medicare_user', JSON.stringify(safeUser));

    return { success: true, user: safeUser };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('medicare_user');
  };

  const updateProfile = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('medicare_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
