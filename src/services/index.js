import { apiClient } from "./apiClient";

const USER_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "image",
  "role",
  "age",
  "gender",
  "phone",
  "company",
  "address",
  "university",
].join(",");

export const userService = {
  list({ limit = 8, skip = 0, q = "", signal } = {}) {
    const qs = new URLSearchParams({ limit: String(limit), skip: String(skip) });
    const path = q
      ? `/users/search?q=${encodeURIComponent(q)}&${qs}`
      : `/users?${qs}&select=${USER_FIELDS}`;
    return apiClient.get(path, { signal });
  },

  detail(id, { signal } = {}) {
    return apiClient.get(`/users/${id}`, { signal });
  },

  todos(id, { limit = 6, signal } = {}) {
    return apiClient.get(`/todos/user/${id}?limit=${limit}`, { signal });
  },

  posts(id, { limit = 3, signal } = {}) {
    return apiClient.get(`/posts/user/${id}?limit=${limit}`, { signal });
  },

  register({ firstName, lastName, age, username, password, email }, { signal } = {}) {
    return apiClient.post(
      "/users/add",
      { firstName, lastName, age: Number(age) || 20, username, password, email },
      { signal }
    );
  },

  me(token, { signal } = {}) {
    return apiClient.get("/auth/me", { token, signal });
  },
};

export const authService = {
  login({ username, password }, { signal } = {}) {
    return apiClient.post(
      "/auth/login",
      { username, password, expiresInMins: 60 },
      { signal }
    );
  },
};

export const productService = {
  list({ limit = 8, skip = 0, category = "", q = "", signal } = {}) {
    const qs = new URLSearchParams({ limit: String(limit), skip: String(skip) });
    let path = `/products?${qs}&select=title,price,thumbnail,rating,category,stock,brand`;
    if (category) path = `/products/category/${encodeURIComponent(category)}?${qs}`;
    if (q) path = `/products/search?q=${encodeURIComponent(q)}&${qs}`;
    return apiClient.get(path, { signal });
  },

  detail(id, { signal } = {}) {
    return apiClient.get(`/products/${id}`, { signal });
  },

  categories({ signal } = {}) {
    return apiClient.get("/products/category-list", { signal });
  },
};
