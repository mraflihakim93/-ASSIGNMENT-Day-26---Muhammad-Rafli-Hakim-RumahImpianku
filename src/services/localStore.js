// Penyimpanan lokal untuk mode "frontend saja" (tanpa backend).
// Semua data disimpan di localStorage browser, jadi perubahan bertahan saat
// refresh tapi hanya di perangkat itu. Cocok untuk demo di hosting statis.

const PRODUCTS_KEY = "rumahimpian.products";
const SEED_FLAG = "rumahimpian.products-seeded";

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* localStorage bisa diblokir di mode private */
  }
}

export function readLocalProducts() {
  return read(PRODUCTS_KEY, []);
}

export function writeLocalProducts(list) {
  write(PRODUCTS_KEY, list);
}

export function hasSeededProducts() {
  try {
    return window.localStorage.getItem(SEED_FLAG) === "1";
  } catch {
    return false;
  }
}

export function markSeededProducts() {
  try {
    window.localStorage.setItem(SEED_FLAG, "1");
  } catch {
    /* abaikan */
  }
}

export function nextLocalId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}
