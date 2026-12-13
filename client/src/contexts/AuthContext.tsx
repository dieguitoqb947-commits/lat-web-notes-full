import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { CurrentUser } from '../types';
import { getCurrentUser, setUnauthorizedHandler } from '../utils/api';

type AuthContextValue = {
  currentUser: CurrentUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: CurrentUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  currentUser: null,
  isAuthenticated: false,
  isLoading: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      localStorage.removeItem('auth-token');
      setCurrentUser(null);
      setIsAuthenticated(false);
    });

    const token = localStorage.getItem('auth-token');
    if (!token) {
      setIsLoading(false);
      return () => setUnauthorizedHandler(() => {});
    }
    getCurrentUser()
      .then((user) => {
        setCurrentUser(user);
        setIsAuthenticated(true);
      })
      .catch(() => {
        localStorage.removeItem('auth-token');
        setCurrentUser(null);
        setIsAuthenticated(false);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => setUnauthorizedHandler(() => {});
  }, []);

  function login(token: string, user: CurrentUser) {
    localStorage.setItem('auth-token', token);
    setCurrentUser(user);
    setIsAuthenticated(true);
  }

  function logout() {
    localStorage.removeItem('auth-token');
    setCurrentUser(null);
    setIsAuthenticated(false);
  }

  return (
    <AuthContext.Provider
      value={{ currentUser, isAuthenticated, isLoading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
