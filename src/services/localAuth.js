// Penyimpanan akun lokal untuk mode "frontend saja" (tanpa backend).
// Data akun disimpan di localStorage browser, jadi hanya cocok untuk demo
// dan tidak boleh dipakai untuk data sensitif sungguhan.

const USERS_KEY = "rumahimpian.accounts";

function readAccounts() {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch {
    /* localStorage bisa diblokir di mode private */
  }
}

// Hash sederhana (bukan enkripsi aman). Cukup supaya password tidak tersimpan
// sebagai teks biasa di localStorage untuk keperluan demo.
function hashPassword(value) {
  const text = String(value ?? "");
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv1a-${(hash >>> 0).toString(16)}`;
}

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function publicUser(account) {
  return {
    id: account.id,
    username: account.email,
    email: account.email,
    firstName: account.name.split(" ")[0] ?? "",
    lastName: account.name.split(" ").slice(1).join(" "),
    role: account.role,
    name: account.name,
  };
}

export function isLocalMode() {
  return true;
}

export const localAuth = {
  async login({ email, password }) {
    const target = normalizeEmail(email);
    const account = readAccounts().find((item) => item.email === target);
    if (!account) {
      throw new Error("Email belum terdaftar. Silakan daftar dulu.");
    }
    if (account.passwordHash !== hashPassword(password)) {
      throw new Error("Email atau password salah.");
    }
    return publicUser(account);
  },

  async register({ name, email, password, role }) {
    const target = normalizeEmail(email);
    const cleanName = String(name ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      throw new Error("Format email tidak valid.");
    }
    if (cleanName.length < 2) {
      throw new Error("Nama minimal 2 karakter.");
    }
    if (String(password ?? "").length < 6) {
      throw new Error("Password minimal 6 karakter.");
    }

    const accounts = readAccounts();
    if (accounts.some((item) => item.email === target)) {
      throw new Error("Email sudah terdaftar. Silakan login.");
    }

    const account = {
      id: Date.now(),
      name: cleanName,
      email: target,
      passwordHash: hashPassword(password),
      role: role === "Penjual" ? "Penjual" : "Pembeli",
    };
    writeAccounts([account, ...accounts]);
    return publicUser(account);
  },
};
