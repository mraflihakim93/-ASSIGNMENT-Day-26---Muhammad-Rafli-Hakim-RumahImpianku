import { apiClient, authClient, ApiError } from "./apiClient";
import {
  listingTypeBySlug,
  listingTypeSlugs,
} from "../data/storeTheme";

export const propertyCategories = listingTypeSlugs;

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
  const result = await apiClient.get("/products", { signal });
  return Array.isArray(result?.data) ? result.data : [];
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
    try {
      const result = await apiClient.get(`/products/${id}`, { signal });
      if (!result?.data) throw new ApiError("Properti tidak ditemukan.", 404, null);
      return mapBackendProduct(result.data);
    } catch (error) {
      if (error.status === 404) {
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
    const result = await apiClient.post("/products", toBackendPayload(payload), { token, signal });
    return result?.data ? mapBackendProduct(result.data) : result;
  },

  async update(id, payload, { token, signal } = {}) {
    const result = await apiClient.put(`/products/${id}`, toBackendPayload(payload), { token, signal });
    return result?.data ? mapBackendProduct(result.data) : result;
  },

  async remove(id, { token, signal } = {}) {
    return apiClient.delete(`/products/${id}`, { token, signal });
  },

  async mine({ token, signal } = {}) {
    const result = await apiClient.get("/products/mine/list", { token, signal });
    return Array.isArray(result?.data) ? result.data.map(mapBackendProduct) : [];
  },
};

export function propertyLabel(slug) {
  return listingTypeBySlug(slug)?.unit ?? slug;
}

export const userService = {
  async list({ limit = 8, skip = 0, q = "", signal } = {}) {
    const result = await apiClient.get("/sellers", { signal });
    let list = (Array.isArray(result?.data) ? result.data : []).map(toAgent);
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
    const result = await apiClient.get("/sellers", { signal });
    const found = (Array.isArray(result?.data) ? result.data : []).find(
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

function splitName(name = "") {
  const parts = String(name).trim().split(/\s+/);
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
}

// Autentikasi backend RumahImpian. Response: { success, message, token, data }.
export const authService = {
  async login({ email, password }, { signal } = {}) {
    const result = await authClient.post(
      "/auth/login",
      { email: String(email ?? "").trim(), password },
      { signal }
    );
    const user = result?.data ?? {};
    const { firstName, lastName } = splitName(user.name);
    return {
      accessToken: result.token,
      refreshToken: result.token,
      user: {
        id: user.id,
        username: user.email,
        email: user.email ?? "",
        firstName,
        lastName,
        role: user.role ?? "Pembeli",
      },
    };
  },

  async register({ name, email, password, role }, { signal } = {}) {
    const result = await authClient.post(
      "/auth/register",
      {
        name: String(name ?? "").trim(),
        email: String(email ?? "").trim(),
        password,
        role,
      },
      { signal }
    );
    return result;
  },

  me(token, { signal } = {}) {
    return authClient.get("/auth/me", { token, signal });
  },
};

export { usdToIdr };
