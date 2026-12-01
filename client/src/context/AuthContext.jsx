import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'openshelf-auth';
const AuthContext = createContext(null);

function readAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return saved?.accessToken ? saved : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(readAuth);

  const setSession = useCallback((response) => {
    const nextSession = {
      accessToken: response.access_token,
      user: response.user,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSessionState(nextSession);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSessionState(null);
  }, []);

  const value = useMemo(() => ({
    token: session?.accessToken ?? null,
    user: session?.user ?? null,
    setSession,
    logout,
  }), [session, setSession, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
