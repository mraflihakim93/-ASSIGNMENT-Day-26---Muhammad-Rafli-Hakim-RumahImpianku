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
const DEMO_KEY = "rumahimpian.demo-accounts";
const EXPIRED_FLAG = "rumahimpian.session-expired";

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

/** Hash password akun lokal (SHA-256 + salt) agar tidak disimpan plaintext. */
async function hashPassword(password, salt = "rumahimpian") {
  const value = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(value)
    );
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return `fallback-${Math.abs(hash).toString(16)}`;
}

async function matchesPassword(account, password) {
  if (!account) return false;
  if (typeof account.passwordHash === "string") {
    const candidate = await hashPassword(password, account.salt);
    return candidate === account.passwordHash;
  }
  return false;
}

// Kredensial demo tetap ditulis di UI/dokumentasi (akun publik Fake Store),
// tetapi yang disimpan di localStorage hanya hash-nya.
export const DEMO_ACCOUNT = {
  username: "johnd",
  password: "m38rmF$",
  firstName: "Rafli",
  lastName: "Hakim",
  email: "john@gmail.com",
};

const DEMO_SALT = "rumahimpian-demo";
let demoAccountReady = null;

/** Versi tersimpan dari akun demo (hanya hash password). */
async function demoAccount() {
  if (!demoAccountReady) {
    demoAccountReady = {
      username: DEMO_ACCOUNT.username,
      salt: DEMO_SALT,
      passwordHash: await hashPassword(DEMO_ACCOUNT.password, DEMO_SALT),
      firstName: DEMO_ACCOUNT.firstName,
      lastName: DEMO_ACCOUNT.lastName,
      email: DEMO_ACCOUNT.email,
    };
  }
  return demoAccountReady;
}

/**
 * Baca klaim `exp` dari JWT. Token demo (`demo-...`) bukan JWT sehingga
 * dianggap tidak punya masa berlaku.
 */
export function tokenExpiry(token) {
  if (!token || String(token).startsWith("demo-")) return null;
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
      // Token kedaluwarsa: kembalikan penanda agar UI tahu alasannya, lalu
      // penghapusan dilakukan AuthProvider setelah mount.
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

export function readDemoAccounts() {
  try {
    return JSON.parse(window.localStorage.getItem(DEMO_KEY)) ?? null;
  } catch {
    return null;
  }
}

function saveDemoAccount(account) {
  window.localStorage.setItem(DEMO_KEY, JSON.stringify(account));
}

function makeSession({ firstName, lastName, email, username, image }) {
  return {
    accessToken: `demo-${Date.now()}`,
    refreshToken: `demo-refresh-${Date.now()}`,
    user: {
      username,
      firstName,
      lastName,
      email: email ?? "",
      image: image ?? "",
      role: "admin",
    },
  };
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

  // Token bisa kedaluwarsa saat aplikasi masih terbuka: periksa berkala.
  useEffect(() => {
    if (!session?.accessToken) return undefined;
    const check = () => {
      if (isTokenExpired(session.accessToken)) {
        markSessionExpired();
        setSession(null);
      }
    };
    check();
    const timer = window.setInterval(check, 30_000);
    return () => window.clearInterval(timer);
  }, [session]);

  const login = useCallback(async (credentials) => {
    const username = String(credentials.username ?? "").trim();
    const password = String(credentials.password ?? "");

    const stored = readDemoAccounts();
    const account =
      stored && stored.username === username ? stored : await demoAccount();

    if (username === account.username && (await matchesPassword(account, password))) {
      if (!stored || stored.username !== account.username) saveDemoAccount(account);
      setSession(makeSession(account));
      return account;
    }

    const data = await authService.login({ username, password });
    const { accessToken, refreshToken, ...profile } = data;
    setSession({ accessToken, refreshToken, user: profile });
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const username = String(payload.username ?? "").trim();
    const salt = `s${Date.now().toString(36)}`;
    const account = {
      username,
      salt,
      passwordHash: await hashPassword(payload.password, salt),
      firstName: payload.firstName ?? "",
      lastName: payload.lastName ?? "",
      email: payload.email ?? "",
    };

    try {
      await authService.register(payload);
    } catch {
      /* Fake Store API hanya simulasi; akun lokal tetap dibuat */
    }

    saveDemoAccount(account);
    return account;
  }, []);

  const loginAsDemo = useCallback(async () => {
    const stored = readDemoAccounts();
    const demo = stored?.username === DEMO_ACCOUNT.username ? stored : await demoAccount();
    saveDemoAccount(demo);
    setSession(makeSession(demo));
    return demo;
  }, []);

  const logout = useCallback(() => setSession(null), []);


  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.accessToken ?? null,
      isAuthenticated: Boolean(session?.accessToken) && !isTokenExpired(session?.accessToken),
      expired:
        expiredOnLoad ||
        (Boolean(session?.accessToken) && isTokenExpired(session?.accessToken)),
      login,
      register,
      loginAsDemo,
      logout,
    }),
    [session, expiredOnLoad, login, register, loginAsDemo, logout]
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
