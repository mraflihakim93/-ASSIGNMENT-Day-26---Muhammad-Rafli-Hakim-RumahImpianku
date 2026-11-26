import { apiClient, ApiError } from "./apiClient";
import {
  agentForUser,
  AGENT_STATUS,
  listingTypeBySlug,
  listingTypeSlugs,
  fakeCategoryFor,
  mapProduct,
} from "../data/storeTheme";

export const propertyCategories = listingTypeSlugs;

function usdToIdr(value) {
  return Math.round(Number(value || 0) * 15800);
}

export function toAgent(user) {
  const theme = agentForUser(user);
  const address = user.address ?? {};
  return {
    id: user.id,
    username: user.username ?? `agen${user.id}`,
    firstName: theme.name.split(" ")[0] ?? "",
    lastName: theme.name.split(" ").slice(1).join(" "),
    name: theme.name,
    email: user.email,
    phone: user.phone,
    image: theme.image,
    role: "Agen",
    title: theme.title,
    city: theme.city,
    bio: `${theme.name} membantu calon pembeli di Marketplace ini, termasuk menjelaskan detail produk dan proses transaksi.`,
    speciality: theme.speciality,
    status: AGENT_STATUS,
    company: { name: "RumahImpian" },
    address: {
      address: `Wilayah layanan ${theme.city}`,
      city: theme.city,
      state: "",
      postalCode: address.zipcode ?? "",
      country: "Indonesia",
    },
  };
}

export function toListing(product, ordinal = 0) {
  return mapProduct(product, ordinal);
}

export function propertyLabel(slug) {
  return listingTypeBySlug(slug)?.unit ?? slug;
}

export function fakeIdOf(id) {
  const value = String(id);
  return value.includes("-") ? value.split("-").pop() : value;
}

// Payload form -> payload POST/PUT /products sesuai kontrak Fake Store API.
export function toFakeStorePayload(listing) {
  return {
    title: listing.title,
    price: Math.round((Number(listing.price) || 0) / 15800 * 100) / 100,
    description: listing.description ?? "",
    image: listing.image ?? "",
  };
}

// Mapping Fake Store -> properti. Semua data katalog tetap dibaca dari API:
// - kategori dipakai untuk menentukan jenis properti (lihat FAKE_CATEGORY_MAP)
// - id, harga (USD), rating, dan jumlah ulasan berasal dari respons /products
const MAPPED_TTL = 60_000;
let mappedCache = null;

function mapProductList(products) {
  const counters = {};
  return (products ?? []).filter(Boolean).map((product) => {
    const ordinal = counters[product.category] ?? 0;
    counters[product.category] = ordinal + 1;
    return mapProduct(product, ordinal);
  });
}

/** Hasil mapping di-cache sebentar agar katalog/detail tidak memanggil API berulang. */
async function fetchMappedProducts({ signal, force = false } = {}) {
  if (!force && mappedCache && Date.now() - mappedCache.at < MAPPED_TTL) {
    return mappedCache.items;
  }

  const products = await apiClient.get("/products?limit=0", { signal });
  const items = mapProductList(products);
  mappedCache = { items, at: Date.now() };
  return items;
}

/** Bersihkan cache setelah operasi tulis supaya data berikutnya segar. */
export function invalidateProductCache() {
  mappedCache = null;
}

export const productService = {
  async list({ limit = 8, skip = 0, category = "", q = "", signal } = {}) {
    let list = await fetchMappedProducts({ signal });
    if (category) list = list.filter((item) => item.category === category);
    if (q) {
      const needle = q.trim().toLowerCase();
      list = list.filter((item) => {
        const haystack = [item.title, item.description, item.kind, item.location]
          .join(" ")
          .toLowerCase();
        return needle.split(/\s+/).every((word) => haystack.includes(word));
      });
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
    const key = String(id);
    const fakeId = fakeIdOf(key);

    // Cukup satu request: hasil mapping dari cache, fallback ke /products/:id.
    const mapped = await fetchMappedProducts({ signal });
    const found = mapped.find((item) => item.id === key);
    if (found) return found;

    let product = null;
    try {
      product = await apiClient.get(`/products/${fakeId}`, { signal });
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    if (!product || !product.id) {
      throw new ApiError("Properti tidak ditemukan.", 404, null);
    }
    return toListing(product, 0);
  },

  async categories({ signal } = {}) {
    const mapped = await fetchMappedProducts({ signal });

    return listingTypeSlugs.map((slug) => {
      const items = mapped.filter((item) => item.category === slug);
      const prices = items.map((item) => item.price);
      return {
        slug,
        label: propertyLabel(slug),
        fakeCategory: fakeCategoryFor(slug),
        count: items.length,
        forSale: items.filter((item) => item.listingType === "Dijual").length,
        forRent: items.filter((item) => item.listingType === "Disewa").length,
        minPrice: prices.length ? Math.min(...prices) : 0,
        image: items[0]?.image ?? "",
      };
    });
  },

  // Endpoint tulis Fake Store API dipakai untuk simulasi seller
  // (POST/PUT/DELETE /products), hasilnya disinkronkan di usePropertyStore.
  async create(payload, { signal } = {}) {
    const result = await apiClient.post("/products", toFakeStorePayload(payload), { signal });
    invalidateProductCache();
    return result;
  },

  async update(id, payload, { signal } = {}) {
    const result = await apiClient.put(
      `/products/${fakeIdOf(id)}`,
      toFakeStorePayload(payload),
      { signal }
    );
    invalidateProductCache();
    return result;
  },

  async remove(id, { signal } = {}) {
    const result = await apiClient.delete(`/products/${fakeIdOf(id)}`, { signal });
    invalidateProductCache();
    return result;
  },
};

export const userService = {
  async list({ limit = 8, skip = 0, q = "", signal } = {}) {
    const users = await apiClient.get("/users", { signal });
    let list = (users ?? []).map(toAgent);
    if (q) {
      const needle = q.trim().toLowerCase();
      list = list.filter((user) =>
        [user.name, user.email, user.username, user.city, user.title]
          .join(" ")
          .toLowerCase()
          .includes(needle)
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
    const user = await apiClient.get(`/users/${id}`, { signal });
    return toAgent(user);
  },

  async listings(id, { limit = 3, signal } = {}) {
    const listings = await fetchMappedProducts({ signal });
    const agentId = Number(id);
    const owned = listings.filter((item) => (item.fakeId + agentId) % 2 === 0);
    const list = (owned.length ? owned : listings).slice(0, limit);
    return { products: list, total: list.length };
  },

  register(payload, { signal } = {}) {
    return apiClient.post(
      "/users",
      {
        email: payload.email,
        username: payload.username,
        password: payload.password,
        name: { firstname: payload.firstName, lastname: payload.lastName },
        address: { city: "", street: "", number: 0, zipcode: "" },
        phone: "",
      },
      { signal }
    );
  },

  me(token, { signal } = {}) {
    return apiClient.get("/users/1", { token, signal });
  },
};

function decodeJwtSubject(token) {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json)?.sub ?? null;
  } catch {
    return null;
  }
}

export const authService = {
  // Fake Store API: POST /auth/login hanya mengembalikan token yang sub-nya
  // adalah id user (tidak ada data profil). Id diambil dari JWT lalu profilnya
  // diambil ulang dari /users/:id, setelah itu dipetakan menjadi agen.
  async login({ username, password }, { signal } = {}) {
    let result;
    try {
      result = await apiClient.post("/auth/login", { username, password }, { signal });
    } catch (error) {
      if (error.status === 401 || error.status === 400) {
        throw new ApiError("Username atau password salah.", 401, error.data);
      }
      throw error;
    }

    if (!result?.token) {
      throw new ApiError("Username atau password salah.", 401, result);
    }

    const subjectId = result.id ?? decodeJwtSubject(result.token);
    const agents = await userService.list({ limit: 0, signal });
    const matched =
      agents.users.find((agent) => String(agent.id) === String(subjectId)) ??
      agents.users.find((agent) => agent.username === username) ??
      null;

    return {
      id: subjectId ?? matched?.id ?? null,
      accessToken: result.token,
      refreshToken: result.token,
      username: matched?.username ?? username,
      firstName: matched?.firstName ?? "",
      lastName: matched?.lastName ?? "",
      email: matched?.email ?? "",
      image: matched?.image ?? "",
      role: "Agen",
    };
  },
};

export { usdToIdr };
