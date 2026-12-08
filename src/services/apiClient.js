// Konfigurasi lewat env (Vite) agar URL/secret tidak ditulis langsung di kode.
// Nilai diambil dari .env lokal (tidak di-commit) atau .env.example.

// API data properti (katalog, penjual).
const BASE_URL = import.meta.env?.VITE_API_BASE_URL || "https://fakestoreapi.com";

// Backend autentikasi sendiri (Express + MySQL), endpoint berawalan /api.
const AUTH_URL =
  import.meta.env?.VITE_AUTH_BASE_URL || "http://localhost:3000/api";

// Opsional: API key dikirim sebagai header bila diisi di .env.
const API_KEY = import.meta.env?.VITE_API_KEY || "";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request(
  path,
  { method = "GET", body, token, signal, baseUrl = BASE_URL } = {}
) {
  const headers = { Accept: "application/json" };
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (API_KEY && baseUrl === BASE_URL) headers["X-API-Key"] = API_KEY;

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      "Tidak bisa menghubungi server. Periksa koneksi internet Anda.",
      0
    );
  }

  const text = await response.text();
  const data = text ? safeParse(text) : null;

  if (!response.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `Permintaan gagal (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export const apiClient = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body }),
  put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};

// Klien khusus backend auth: path relatif terhadap AUTH_URL.
export const authClient = {
  get: (path, options) => request(path, { ...options, method: "GET", baseUrl: AUTH_URL }),
  post: (path, body, options) =>
    request(path, { ...options, method: "POST", body, baseUrl: AUTH_URL }),
};

export { BASE_URL, AUTH_URL };
