import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, AuthCredentials, RegisterPayload } from '../types';
import { authApi } from '../services/api';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: AuthCredentials) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('token');
    if (!stored) { setIsLoading(false); return; }

    authApi.getMe()
      .then((res) => {
        if (res.data.data?.user) setUser(res.data.data.user);
        else logout();
      })
      .catch(() => logout())
      .finally(() => setIsLoading(false));
  }, [logout]);

  const login = async (credentials: AuthCredentials) => {
    const res = await authApi.login(credentials);
    const { user: u, token: t } = res.data.data!;
    localStorage.setItem('token', t);
    setToken(t);
    setUser(u);
  };

  const register = async (payload: RegisterPayload) => {
    const res = await authApi.register(payload);
    const { user: u, token: t } = res.data.data!;
    localStorage.setItem('token', t);
    setToken(t);
    setUser(u);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
