import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService, userService } from "../services";

const AuthContext = createContext(null);
const STORAGE_KEY = "rumahimpian.auth";

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.accessToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistSession(session) {
  try {
    if (session) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    /* localStorage bisa diblokir di mode private */
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() =>
    typeof window === "undefined" ? null : readStoredSession()
  );

  useEffect(() => {
    persistSession(session);
  }, [session]);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    const { accessToken, refreshToken, ...profile } = data;
    setSession({ accessToken, refreshToken, user: profile });
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await userService.register(payload);
    return data;
  }, []);

  const logout = useCallback(() => setSession(null), []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.accessToken ?? null,
      isAuthenticated: Boolean(session?.accessToken),
      login,
      register,
      logout,
    }),
    [session, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  }
  return context;
}
