import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';
import { getStoredToken, setStoredToken } from '../services/api.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  // Hydrate authenticated session on initial load
  useEffect(() => {
    let active = true;

    async function verifySession() {
      const existingToken = getStoredToken();
      if (!existingToken) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        const currentUser = await authService.getMe();
        if (active) {
          setUser(currentUser);
          setToken(existingToken);
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  // Listen for global 401 unauthorized events from Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener('sweety:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('sweety:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const { user: loggedInUser, token: accessToken } = await authService.login(credentials);
    setStoredToken(accessToken);
    setToken(accessToken);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const { user: newUser, token: accessToken } = await authService.register(payload);
    setStoredToken(accessToken);
    setToken(accessToken);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const currentUser = await authService.getMe();
    setUser(currentUser);
    return currentUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isInitializing,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, isInitializing, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
