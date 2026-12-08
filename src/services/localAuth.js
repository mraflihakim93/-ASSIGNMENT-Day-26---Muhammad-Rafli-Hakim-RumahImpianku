// Akun disimpan di localStorage karena aplikasi ini jalan tanpa backend.
// Hanya untuk keperluan demo, bukan untuk data sungguhan.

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

const FAKE_USERS_URL = "https://fakestoreapi.com/users";

let fakeUsersCache = null;

// Ambil daftar akun dari Fake Store API (sekali, lalu di-cache).
async function loadFakeUsers() {
  if (fakeUsersCache) return fakeUsersCache;
  const res = await fetch(FAKE_USERS_URL);
  if (!res.ok) throw new Error("Gagal memuat akun contoh.");
  const list = await res.json();
  fakeUsersCache = Array.isArray(list) ? list : [];
  return fakeUsersCache;
}

// Fake Store tidak punya peran. Separuh akun dibuat Penjual, separuh Pembeli.
function roleForFakeUser(user) {
  return user.id % 2 === 1 ? "Penjual" : "Pembeli";
}

function publicFakeUser(user) {
  const name =
    user.name?.firstname && user.name?.lastname
      ? `${user.name.firstname} ${user.name.lastname}`
      : user.username ?? user.email;
  return {
    id: user.id,
    username: user.username ?? user.email,
    email: user.email,
    firstName: user.name?.firstname ?? user.username ?? "",
    lastName: user.name?.lastname ?? "",
    role: roleForFakeUser(user),
    name,
  };
}

export const localAuth = {
  async login({ email, password }) {
    const target = normalizeEmail(email);

    // 1) Akun yang didaftarkan sendiri di browser ini.
    const account = readAccounts().find((item) => item.email === target);
    if (account) {
      if (account.passwordHash !== hashPassword(password)) {
        throw new Error("Email atau password salah.");
      }
      return publicUser(account);
    }

    // 2) Akun contoh dari Fake Store API (bisa login dengan email atau username).
    try {
      const users = await loadFakeUsers();
      const found = users.find(
        (u) =>
          String(u.email).toLowerCase() === target ||
          String(u.username).toLowerCase() === target
      );
      if (found && found.password === password) {
        return publicFakeUser(found);
      }
      if (found) throw new Error("Email atau password salah.");
    } catch {
      /* jaringan gagal: lanjut ke pesan di bawah */
    }

    throw new Error("Email belum terdaftar. Silakan daftar dulu.");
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
