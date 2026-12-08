import { apiClient, ApiError } from "./apiClient";
import { localAuth } from "./localAuth";
import {
  readLocalProducts,
  writeLocalProducts,
  hasSeededProducts,
  markSeededProducts,
  nextLocalId,
} from "./localStore";
import {
  listingTypeBySlug,
  listingTypeSlugs,
  PROPERTY_CATALOG,
  mapProduct,
} from "../data/storeTheme";

export const propertyCategories = listingTypeSlugs;

// Kalau VITE_LOCAL_MODE=true, data diambil dari browser, bukan backend.
const LOCAL_MODE = String(import.meta.env?.VITE_LOCAL_MODE ?? "").toLowerCase() === "true";

const FAKE_PRODUCTS_URL = "https://fakestoreapi.com/products";

// Ambil katalog dari Fake Store API lalu petakan ke properti.
async function fetchFakeProducts(signal) {
  const res = await fetch(FAKE_PRODUCTS_URL, { signal });
  if (!res.ok) throw new Error("Gagal memuat katalog contoh.");
  const list = await res.json();
  return (Array.isArray(list) ? list : []).map((item, index) => {
    const mapped = mapProduct(item, index);
    return {
      id: mapped.id,
      sellerId: null,
      sellerName: null,
      title: mapped.title,
      category: mapped.kind,
      city: mapped.location,
      price: mapped.price,
      bedrooms: mapped.bedrooms ?? 0,
      bathrooms: mapped.bathrooms ?? 0,
      area: mapped.area ?? 0,
      description: mapped.description ?? "",
      image: mapped.image ?? "",
    };
  });
}

function slugToCategoryLabel(slug) {
  return listingTypeBySlug(slug)?.unit ?? slug;
}

// Ubah katalog statis menjadi bentuk baris "backend" agar bisa lewat mapper yang sama.
function seedRowsFromCatalog() {
  return PROPERTY_CATALOG.map((item, index) => ({
    id: index + 1,
    sellerId: null,
    sellerName: null,
    title: item.title,
    category: slugToCategoryLabel(item.category),
    city: item.location,
    price: item.price,
    bedrooms: item.bedrooms ?? 0,
    bathrooms: item.bathrooms ?? 0,
    area: item.area ?? 0,
    description: item.description ?? "",
    image: item.image ?? "",
  }));
}

function ensureLocalSeed() {
  if (hasSeededProducts() && readLocalProducts().length > 0) return;
  writeLocalProducts(seedRowsFromCatalog());
  markSeededProducts();
}

// Isi katalog dari Fake Store API bila browser ini belum punya data.
async function ensureFakeSeed(signal) {
  if (hasSeededProducts() && readLocalProducts().length > 0) return;
  try {
    const rows = await fetchFakeProducts(signal);
    if (rows.length > 0) {
      writeLocalProducts(rows);
      markSeededProducts();
      return;
    }
  } catch {
    /* jaringan gagal: pakai katalog statis di bawah */
  }
  ensureLocalSeed();
}

function usdToIdr(value) {
  return Math.round(Number(value || 0) * 15800);
}

function slugifyCategory(label = "") {
  const slug = String(label).toLowerCase();
  return listingTypeSlugs.includes(slug) ? slug : "rumah";
}

// Backend produk mengembalikan bentuk mentah; ubah ke bentuk yang dipakai UI.
function mapBackendProduct(row) {
  const slug = slugifyCategory(row.category);
  const type = listingTypeBySlug(slug) ?? listingTypeBySlug("rumah");
  return {
    id: String(row.id),
    listingId: String(row.id),
    fakeId: row.id,
    category: slug,
    kind: type.unit,
    title: row.title,
    location: row.city ? `${row.city}` : type.location,
    listingType: "Dijual",
    price: Number(row.price) || 0,
    bedrooms: row.bedrooms ?? 0,
    bathrooms: row.bathrooms ?? 0,
    area: row.area ?? 0,
    certificate: "-",
    rating: 0,
    reviews: 0,
    description: row.description ?? "",
    image: row.image || "",
    sellerId: row.sellerId,
    sellerName: row.sellerName,
  };
}

export function toAgent(user) {
  return {
    id: user.id,
    username: user.email ?? `penjual${user.id}`,
    firstName: user.firstName ?? String(user.name || "").split(" ")[0] ?? "",
    lastName: user.lastName ?? String(user.name || "").split(" ").slice(1).join(" "),
    name: user.name,
    email: user.email,
    phone: "",
    image: user.image ?? "",
    role: "Agen",
    title: "Penjual RumahImpian",
    city: user.city ?? "",
    bio: `${user.name} memasarkan properti di RumahImpian.`,
    speciality: [],
    status: { verified: "Terverifikasi", responseTime: "Balas < 1 jam", deals: "-" },
    company: { name: "RumahImpian" },
    totalListings: user.totalListings ?? 0,
    address: {
      address: user.city ? `Wilayah ${user.city}` : "Indonesia",
      city: user.city ?? "",
      state: "",
      postalCode: "",
      country: "Indonesia",
    },
  };
}

export function toListing(product) {
  return mapBackendProduct(product);
}

/** Backend menerima field datar sesuai kolom tabel products. */
export function toBackendPayload(listing) {
  return {
    title: listing.title,
    category: listing.kind ?? listing.category ?? "Rumah",
    city: listing.city ?? "",
    price: Number(listing.price) || 0,
    bedrooms: Number(listing.bedrooms) || 0,
    bathrooms: Number(listing.bathrooms) || 0,
    area: Number(listing.area) || 0,
    description: listing.description ?? "",
    image: listing.image ?? "",
  };
}

async function fetchProducts({ signal } = {}) {
  if (LOCAL_MODE) {
    await ensureFakeSeed(signal);
    return readLocalProducts();
  }
  try {
    const result = await apiClient.get("/products", { signal });
    return Array.isArray(result?.data) ? result.data : [];
  } catch (error) {
    // Kalau backend tidak bisa dihubungi, pakai data yang ada di browser.
    if (error?.status === 0) {
      await ensureFakeSeed(signal);
      return readLocalProducts();
    }
    throw error;
  }
}

export const productService = {
  async list({ limit = 8, skip = 0, category = "", q = "", signal } = {}) {
    const rows = await fetchProducts({ signal });
    let list = rows.map(mapBackendProduct);

    if (category) list = list.filter((item) => item.category === category);
    if (q) {
      const needle = q.trim().toLowerCase();
      list = list.filter((item) =>
        [item.title, item.description, item.kind, item.location]
          .join(" ")
          .toLowerCase()
          .includes(needle)
      );
    }

    const total = list.length;
    const size = limit > 0 ? limit : list.length;
    return {
      products: list.slice(skip, skip + size),
      total,
      skip,
      limit: size,
    };
  },

  async detail(id, { signal } = {}) {
    if (LOCAL_MODE) {
      await ensureFakeSeed(signal);
      const row = readLocalProducts().find((item) => String(item.id) === String(id));
      if (!row) throw new ApiError("Properti tidak ditemukan.", 404, null);
      return mapBackendProduct(row);
    }
    try {
      const result = await apiClient.get(`/products/${id}`, { signal });
      if (!result?.data) throw new ApiError("Properti tidak ditemukan.", 404, null);
      return mapBackendProduct(result.data);
    } catch (error) {
      if (error.status === 404) {
        throw new ApiError("Properti tidak ditemukan.", 404, null);
      }
      if (error.status === 0) {
        await ensureFakeSeed(signal);
        const row = readLocalProducts().find((item) => String(item.id) === String(id));
        if (row) return mapBackendProduct(row);
        throw new ApiError("Properti tidak ditemukan.", 404, null);
      }
      throw error;
    }
  },

  async categories({ signal } = {}) {
    const mapped = (await fetchProducts({ signal })).map(mapBackendProduct);
    return listingTypeSlugs.map((slug) => {
      const items = mapped.filter((item) => item.category === slug);
      const prices = items.map((item) => item.price);
      return {
        slug,
        label: propertyLabel(slug),
        count: items.length,
        forSale: items.length,
        forRent: 0,
        minPrice: prices.length ? Math.min(...prices) : 0,
        image: items[0]?.image ?? "",
      };
    });
  },

  async create(payload, { token, signal } = {}) {
    if (LOCAL_MODE) {
      await ensureFakeSeed(signal);
      const row = {
        id: nextLocalId(),
        sellerId: null,
        sellerName: null,
        ...toBackendPayload(payload),
      };
      writeLocalProducts([row, ...readLocalProducts()]);
      return mapBackendProduct(row);
    }
    const result = await apiClient.post("/products", toBackendPayload(payload), { token, signal });
    return result?.data ? mapBackendProduct(result.data) : result;
  },

  async update(id, payload, { token, signal } = {}) {
    if (LOCAL_MODE) {
      const rows = readLocalProducts();
      const index = rows.findIndex((item) => String(item.id) === String(id));
      if (index < 0) throw new ApiError("Properti tidak ditemukan.", 404, null);
      const updated = { ...rows[index], ...toBackendPayload(payload) };
      rows[index] = updated;
      writeLocalProducts(rows);
      return mapBackendProduct(updated);
    }
    const result = await apiClient.put(`/products/${id}`, toBackendPayload(payload), { token, signal });
    return result?.data ? mapBackendProduct(result.data) : result;
  },

  async remove(id, { token, signal } = {}) {
    if (LOCAL_MODE) {
      writeLocalProducts(
        readLocalProducts().filter((item) => String(item.id) !== String(id))
      );
      return { success: true };
    }
    return apiClient.delete(`/products/${id}`, { token, signal });
  },

  async mine({ token, signal } = {}) {
    if (LOCAL_MODE) {
      await ensureFakeSeed(signal);
      return readLocalProducts().map(mapBackendProduct);
    }
    const result = await apiClient.get("/products/mine/list", { token, signal });
    return Array.isArray(result?.data) ? result.data.map(mapBackendProduct) : [];
  },
};

export function propertyLabel(slug) {
  return listingTypeBySlug(slug)?.unit ?? slug;
}

// Daftar penjual contoh untuk mode lokal (tanpa backend).
const LOCAL_SELLERS = [
  {
    id: 1,
    name: "Sari Nugraheni",
    email: "sari@rumahimpian.id",
    role: "Penjual",
    city: "Bandung",
    totalListings: 0,
  },
  {
    id: 2,
    name: "Budi Santoso",
    email: "budi@rumahimpian.id",
    role: "Penjual",
    city: "Bandung",
    totalListings: 0,
  },
];

async function fetchSellers({ signal } = {}) {
  if (LOCAL_MODE) return LOCAL_SELLERS;
  try {
    const result = await apiClient.get("/sellers", { signal });
    return Array.isArray(result?.data) ? result.data : [];
  } catch (error) {
    if (error?.status === 0) return LOCAL_SELLERS;
    throw error;
  }
}

export const userService = {
  async list({ limit = 8, skip = 0, q = "", signal } = {}) {
    let list = (await fetchSellers({ signal })).map(toAgent);
    if (q) {
      const needle = q.trim().toLowerCase();
      list = list.filter((user) =>
        [user.name, user.email, user.city].join(" ").toLowerCase().includes(needle)
      );
    }
    const size = limit > 0 ? limit : list.length;
    return {
      users: list.slice(skip, skip + size),
      total: list.length,
      skip,
      limit: size,
    };
  },

  async detail(id, { signal } = {}) {
    const found = (await fetchSellers({ signal })).find(
      (row) => String(row.id) === String(id)
    );
    if (!found) throw new ApiError("Penjual tidak ditemukan.", 404, null);
    return toAgent(found);
  },

  async listings(id, { limit = 3, signal } = {}) {
    const rows = await fetchProducts({ signal });
    const list = rows
      .filter((row) => String(row.sellerId) === String(id))
      .map(mapBackendProduct)
      .slice(0, limit);
    return { products: list, total: list.length };
  },
};

// Login lokal: token dibuat seadanya supaya alur sesi tetap jalan.
function createLocalToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    // berlaku 7 hari
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
  };
  const encode = (obj) =>
    btoa(JSON.stringify(obj)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${encode({ alg: "local", typ: "JWT" })}.${encode(payload)}.local`;
}

export const authService = {
  async login({ email, password }) {
    const user = await localAuth.login({ email, password });
    const token = createLocalToken(user);
    return {
      accessToken: token,
      refreshToken: token,
      user,
    };
  },

  async register({ name, email, password, role }) {
    const user = await localAuth.register({ name, email, password, role });
    return { success: true, data: user };
  },

  async me(token) {
    return { success: true, data: null, token };
  },
};

export { usdToIdr };
