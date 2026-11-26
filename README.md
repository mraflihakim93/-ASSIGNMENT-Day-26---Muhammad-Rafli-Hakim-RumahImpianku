# RumahImpian — Marketplace Properti (Day 26)

Aplikasi frontend React untuk marketplace properti **RumahImpian**. Halaman utama
yang tadinya statis sekarang menarik data sungguhan dari **DummyJSON API**, dilengkapi
authentication (login/register), protected route, dan pagination.

> Tema proyek: **Marketplace**. Data properti memakai endpoint `/products`,
> data penjual memakai endpoint `/users`.

---

## 1. Cara menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
```

Perintah lain:

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Development server (Vite) |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Membuat `preview.html` (single file, bisa dibuka langsung tanpa server) |

**Akun demo login:** `emilys` / `emilyspass` (tombol "Isi otomatis akun demo" tersedia di form login).

---

## 2. Library yang digunakan

| Library | Versi | Fungsi |
|---|---|---|
| `react` | 18.3.1 | UI library |
| `react-dom` | 18.3.1 | Render ke DOM |
| `react-router-dom` | 6.30.6 | Routing, `Navigate` untuk protected route, `useParams`/`useSearchParams` |
| `lucide-react` | 0.468.0 | Ikon SVG |
| `tailwindcss` | 3.4.19 | Styling utility-first |
| `autoprefixer`, `postcss` | — | Pipeline CSS |
| `vite` | 6.x | Dev server & bundler |
| `@vitejs/plugin-react` | 4.x | Fast Refresh JSX |

Tidak ada state management eksternal — cukup **Context API** + custom hooks.

---

## 3. Struktur folder

```
src/
├── components/
│   ├── ui/                 # Reusable UI: Button, Card, Badge, Input, Pagination, Spinner, EmptyState, ErrorState, AppLink
│   ├── users/              # UserCard, UserCardSkeleton
│   ├── products/           # ProductCard, ProductCardSkeleton
│   ├── AuthForm.jsx        # Form login & register (satu komponen, prop `mode`)
│   ├── Navbar.jsx  Footer.jsx  Hero.jsx  PageHeader.jsx
│   ├── Partners.jsx  Residences.jsx  WhyChooseUs.jsx  Testimonials.jsx  HelpSection.jsx
├── context/
│   └── AuthContext.jsx     # login, register, logout, token, isAuthenticated
├── hooks/
│   ├── index.js  useApi.js  useDebouncedValue.js
├── layouts/
│   └── AppLayout.jsx       # Navbar + konten + Footer, prop `protected`
├── pages/
│   ├── HomePage.jsx        # Landing marketplace
│   ├── UsersPage.jsx       # Daftar penjual + pagination + pencarian
│   ├── UserDetailPage.jsx  # Profil penjual + alamat + tugas + artikel
│   ├── ProductsPage.jsx    # Katalog properti + filter kategori + pagination
│   ├── ProductDetailPage.jsx
│   ├── AuthPage.jsx        # Login / Register
│   └── NotFoundPage.jsx
├── services/
│   ├── apiClient.js        # fetch wrapper (base URL, Bearer token, ApiError)
│   └── index.js            # userService, authService, productService
├── utils/format.js         # formatRupiah, formatDate, initials, pageCount
├── lib/cn.js               # helper penggabung className
├── App.jsx                 # Definisi route
└── main.jsx                # BrowserRouter + AuthProvider
```

---

## 4. Endpoint DummyJSON yang dipakai

| Halaman / Fitur | Endpoint |
|---|---|
| Daftar penjual (pagination 8/halaman) | `GET /users?limit=8&skip=n&select=…` |
| Pencarian penjual | `GET /users/search?q=…` |
| Detail penjual | `GET /users/:id` |
| Tugas penjual | `GET /todos/user/:id` |
| Artikel penjual | `GET /posts/user/:id` |
| Katalog properti | `GET /products?limit=8&skip=n` |
| Filter kategori | `GET /products/category/:slug` |
| Cari properti | `GET /products/search?q=…` |
| Daftar kategori | `GET /products/category-list` |
| Detail properti | `GET /products/:id` |
| Register | `POST /users/add` |
| Login | `POST /auth/login` |
| Profil dari token | `GET /auth/me` |

---

## 5. Fitur utama (requirement)

### Milestone 1 — CRUD & tampilan
- [x] **Daftar user/penjual** dari `GET /users` — grid kartu responsif.
- [x] **Detail user** — profil, kontak, alamat, tugas (`/todos`), artikel (`/posts`).
- [x] **Pagination** di halaman daftar (8 data/halaman, `?page=` disinkronkan ke URL).
- [x] **Daftar produk (marketplace)** + detail produk, lengkap dengan filter kategori & pencarian.
- [x] **Responsive** — 1 kolom di mobile, 2 di tablet, 4 di desktop; dicek tanpa overflow horizontal.
- [x] Status UI: **skeleton loading**, **error state** dengan tombol "Coba lagi", **empty state**.

### Milestone 2 — Authentication & Authorization (bonus)
| Skenario | Status |
|---|---|
| REGISTER — success (`POST /users/add` → 201) | ✅ pesan sukses + redirect ke login |
| REGISTER — gagal (validasi field kosong/format salah) | ✅ pesan error per-field |
| LOGIN — success (`POST /auth/login`) | ✅ token disimpan + redirect ke halaman tujuan |
| LOGIN — gagal (password salah) | ✅ "Username atau password salah." |
| LIST USERS dengan token | ✅ halaman `/users` dilindungi |
| SINGLE USER dengan token | ✅ halaman `/users/:id` dilindungi |
| **Protected route** | ✅ `AppLayout` dengan prop `protected`; jika belum login muncul notice + link `#/login?redirect=…` |
| Redirect setelah login | ✅ kembali ke halaman yang tadi dituju (`?redirect=`) |
| Session persist | ✅ token + profil user disimpan di `localStorage` |

### Milestone 3 — Styling React-oriented
- Styling per komponen (Tailwind di `className`), bukan satu file CSS global.
- **Props/state untuk styling dinamis**, contoh nyata:
  - `Button` — prop `variant` (`primary` / `secondary` / `ghost` / `danger`) dan `size`.
  - `Badge` — prop `tone` untuk status role user (`admin`, `moderator`, `user`).
  - `UserCard` — menyembunyikan foto dan memakai inisial bila `user.image` kosong.
  - `ProductCard` — badge "Stok N" muncul **kondisional** bila stok ≤ 10.
  - `Pagination` — `aria-current="page"` + class aktif.
  - Navbar — `activePath` membuat menu aktif ter-highlight.
  - Tombol submit form — `loading` prop menampilkan spinner dan menonaktifkan tombol.

---

## 6. Fitur tambahan di luar requirement

1. **Pencarian penjual** dengan debounce 450 ms (tidak memanggil API di setiap ketikan).
2. **Filter kategori produk** (chip kategori dari `GET /products/category-list`).
3. **Sinkronisasi state ke URL** (`?page=2`, `?category=furniture`) — halaman bisa dibagikan/di-refresh.
4. **Redirect after login** (`?redirect=/users/1`).
5. **Skeleton loading** per kartu, bukan hanya spinner.
6. **Konversi harga ke rupiah** (`Intl.NumberFormat`, kurs estimasi 15.800).
7. **404 Page** untuk rute yang tidak ada.
8. **Auth guard UI** — halaman terlindungi menampilkan penjelasan, bukan sekadar lempar ke login.
9. **`preview.html`** — build single-file (CSS + JS di-inline) untuk demo tanpa dev server.
10. **Aksesibilitas dasar** — `aria-label`, `aria-current`, `aria-pressed`, label form, focus ring.

---

## 7. Catatan teknis

- **Router:** memakai `react-router-dom` (`BrowserRouter`) karena kebutuhan protected
  route dan parameter URL. Jika dibuka lewat `file://` gunakan `preview.html`,
  karena BrowserRouter butuh server.
- **Snapshot data:** DummyJSON adalah mock API — data hasil `POST /users/add` tidak
  benar-benar bisa dipakai login. Registrasi tetap menampilkan respons sukses dari
  server dan mengarahkan ke form login.
- **Token kedaluwarsa:** token DummyJSON berlaku 60 menit (`expiresInMins: 60`).
  Jika request terlindungi gagal, cukup logout lalu login ulang.

---

## 8. Repository

Kode kerja disimpan di GitHub:

**https://github.com/mraflihakim93/-ASSIGNMENT-Day-26---Muhammad-Rafli-Hakim-RumahImpianku**

Riwayat commit dibuat bertahap:

| Commit | Isi |
|---|---|
| `feat: landing page RumahImpian dengan React, Tailwind, dan props` | Versi landing statis (Day sebelumnya) |
| `feat(api): service layer DummyJSON + hook useApi` | `services/`, `hooks/useApi` |
| `feat(ui): reusable component Button, Card, Badge, Input, Pagination` | `components/ui` |
| `feat(auth): login, register, protected route` | `context/AuthContext`, `AuthForm`, `AuthPage`, `AppLayout` |
| `feat(users): daftar penjual, detail, pagination` | `UsersPage`, `UserDetailPage` |
| `feat(products): katalog dengan filter kategori` | `ProductsPage`, `ProductDetailPage` |
| `docs: README proyek` | Dokumentasi ini |
