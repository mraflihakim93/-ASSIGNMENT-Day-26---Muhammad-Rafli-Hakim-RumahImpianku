import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authService } from "../services";

const AuthContext = createContext(null);
const STORAGE_KEY = "rumahimpian.auth";
const EXPIRED_FLAG = "rumahimpian.session-expired";

// Peran ditentukan oleh akun (data user), bukan dipilih di pintu masuk.
export const ROLES = {
  BUYER: "Pembeli",
  SELLER: "Penjual",
};

let expiredFlag = false;

export function markSessionExpired() {
  expiredFlag = true;
  try {
    window.sessionStorage.setItem(EXPIRED_FLAG, "1");
  } catch {
    /* sessionStorage bisa diblokir */
  }
}

export function consumeExpiredFlag() {
  let flagged = expiredFlag;
  try {
    if (window.sessionStorage.getItem(EXPIRED_FLAG) === "1") flagged = true;
    window.sessionStorage.removeItem(EXPIRED_FLAG);
  } catch {
    /* ignore */
  }
  expiredFlag = false;
  return flagged;
}

/** Baca klaim `exp` (detik) dari JWT dan kembalikan dalam milidetik. */
export function tokenExpiry(token) {
  if (!token) return null;
  try {
    const payload = String(token).split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const exp = JSON.parse(json)?.exp;
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const expiry = tokenExpiry(token);
  return expiry !== null && expiry <= Date.now();
}

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.accessToken) return null;
    if (isTokenExpired(parsed.accessToken)) {
      return { expiredToken: parsed.accessToken };
    }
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

function readInitialSession() {
  const restored = typeof window === "undefined" ? null : readStoredSession();
  if (restored?.expiredToken) return { session: null, expired: true };
  return { session: restored, expired: false };
}

export function AuthProvider({ children }) {
  const initial = useMemo(() => readInitialSession(), []);
  const [session, setSession] = useState(initial.session);
  const [expiredOnLoad, setExpiredOnLoad] = useState(initial.expired);

  useEffect(() => {
    if (!expiredOnLoad) return;
    markSessionExpired();
    persistSession(null);
    setExpiredOnLoad(false);
  }, [expiredOnLoad]);

  useEffect(() => {
    persistSession(session);
  }, [session]);

  // Token JWT bisa kedaluwarsa saat aplikasi masih terbuka.
  useEffect(() => {
    if (!session?.accessToken) return undefined;
    const expiry = tokenExpiry(session.accessToken);
    if (!expiry) return undefined;
    const check = () => {
      if (expiry <= Date.now()) {
        markSessionExpired();
        setSession(null);
      }
    };
    check();
    const timer = window.setInterval(check, 30_000);
    return () => window.clearInterval(timer);
  }, [session]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authService.login({ email, password });
    setSession({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user });
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, password, role }) => {
    await authService.register({ name, email, password, role });
    return { name, email };
  }, []);

  const logout = useCallback(() => setSession(null), []);

  const value = useMemo(() => {
    const authExpired = isTokenExpired(session?.accessToken);
    return {
      user: session?.user ?? null,
      token: session?.accessToken ?? null,
      isAuthenticated: Boolean(session?.accessToken) && !authExpired,
      expired: expiredOnLoad || authExpired,
      login,
      register,
      logout,
    };
  }, [session, expiredOnLoad, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  }
  return context;
}
