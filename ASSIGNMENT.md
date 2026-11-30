# Penjelasan Assignment Day 26 — RumahImpian Marketplace

Dokumen ini menjelaskan bagaimana setiap poin assignment dikerjakan di project
ini, beserta bukti berupa file dan baris kode yang bisa diperiksa.

**Ringkasan project:** aplikasi frontend React untuk marketplace properti
"RumahImpian" yang menjual **rumah, ruko, villa, dan apartemen**. Data diambil
dari Fake Store API lalu dipetakan ke tema properti, dilengkapi autentikasi,
protected route, dan halaman kelola (CRUD).

**Akun demo login:** `johnd` / `m38rmF$` (juga tersedia tombol
"Masuk langsung sebagai agen demo" di halaman login).

---

## 1. Membangun aplikasi frontend menggunakan React.js

Aplikasi dibangun dengan **React 18 + Vite** dan didekomposisi menjadi halaman,
komponen, hooks, dan service.

| Bagian | Lokasi |
|---|---|
| Entry point & provider | `src/main.jsx` |
| Routing | `src/App.jsx` |
| Halaman | `src/pages/` (Home, Products, ProductDetail, ManageProducts, Users, UserDetail, Auth, NotFound) |
| Komponen UI | `src/components/ui/` (Button, Card, Badge, Input, Pagination, Spinner, EmptyState, ErrorState, AppLink) |
| Komponen domain | `src/components/products/`, `src/components/users/` |
| State global | `src/context/AuthContext.jsx` (Context API) |
| Hooks | `src/hooks/` (`useApi`, `useDebouncedValue`, `usePropertyStore`) |
| Styling | Tailwind CSS 3, tema di `tailwind.config.js` |

Prinsip yang diterapkan:
- **Komponen reusable** dengan props, tidak ada markup yang diduplikasi.
- **Hooks** untuk logika data (`useApi` menangani loading/error/abort).
- **Context API** untuk sesi login, tanpa state management eksternal.

---

## 2. Mengintegrasikan frontend dengan API (case study mini project)

Fake Store API (`https://fakestoreapi.com`) dijadikan sumber data, sesuai case
study marketplace. Karena API tersebut tidak menyediakan data properti, produk
e-commerce dipetakan ke jenis properti.

**Layer API**
- `src/services/apiClient.js` — wrapper `fetch` dengan `ApiError`,
  `AbortController`, header `Authorization`, dan base URL dari `.env`
  (`VITE_API_BASE_URL`).
- `src/services/index.js` — `productService`, `userService`, `authService`.
- `src/data/storeTheme.js` — `FAKE_CATEGORY_MAP` & `mapProduct()`.

**Endpoint yang dipakai**

| Fitur | Endpoint |
|---|---|
| Katalog, filter, statistik | `GET /products?limit=0` |
| Detail properti | `GET /products/:id` |
| Tambah / ubah / hapus | `POST`, `PUT`, `DELETE /products/:id` |
| Daftar & detail user/agen | `GET /users` |
| Login | `POST /auth/login` |
| Register | `POST /users` |

**Mapping kategori → jenis properti**

| Kategori API | Jenis properti | Jumlah |
|---|---|---|
| `men's clothing` | Rumah | 4 |
| `women's clothing` | Apartemen | 6 |
| `jewelery` | Villa | 4 |
| `electronics` | Ruko | 6 |

Dari respons API dipakai `id`, `price` (USD → rupiah, kurs 15.800), `rating.rate`,
dan `rating.count`; judul/lokasi/kamar/sertifikat/foto mengikuti tema properti.

**Penanganan kondisi jaringan:** skeleton loading, `ErrorState` + tombol coba
lagi, `EmptyState`, dan pembatalan request lama dengan `AbortController`.

---

## 3. Mengimplementasikan authentication (register & login)

**File utama:** `src/context/AuthContext.jsx`, `src/components/AuthForm.jsx`,
`src/pages/AuthPage.jsx`, `src/services/index.js` (`authService`).

- **Login** memanggil `POST /auth/login`, membaca `sub` dari JWT untuk mengambil
  profil agen lewat `GET /users/:id`, lalu sesi disimpan di `localStorage`
  (`rumahimpian.auth`).
- **Register** mengirim `POST /users` (simulasi di server), sekaligus membuat
  akun lokal agar bisa langsung dipakai login.
- **Keamanan:** password akun lokal **tidak disimpan plaintext** — disimpan
  sebagai hash SHA-256 + salt (`hashPassword()`).
- **Validasi form:** nama, email, username minimal 4 karakter, password minimal
  6 karakter, dengan pesan error per field.
- **Umpan balik:** banner sukses/gagal (`role="status"` / `role="alert"`).
- **Logout** menghapus sesi dan mengarahkan keluar dari halaman terlindungi.

---

## 4. Menampilkan dan mengelola data user (list & detail)

**List — `src/pages/UsersPage.jsx`**
- Grid kartu responsif (`UserCard`) berisi avatar, nama, `@username`, kota,
  dan spesialisasi.
- Pencarian nama/email/username/kota dengan debounce 450 ms
  (`useDebouncedValue`).
- Kondisi `loading` (skeleton), `error` (retry), dan `empty` (hapus pencarian).

**Detail — `src/pages/UserDetailPage.jsx`**
- Profil agen: badge terverifikasi, wilayah layanan, email, telepon, status
  respons, dan spesialisasi.
- Daftar properti yang ditangani, dapat diklik menuju detail properti.
- Error 404 ditangani dengan pesan "Penjual dengan ID ini tidak ditemukan."

**Fitur kelola (Milestone 1 CRUD) — `src/pages/ManageProductsPage.jsx`**
- Tambah, ubah, dan hapus properti lewat `POST/PUT/DELETE /products`.
- `PropertyForm` (`src/components/products/PropertyForm.jsx`) dengan validasi.
- Karena endpoint tulis Fake Store hanya simulasi, hasil perubahan disimpan di
  `localStorage` (`rumahimpian.property-overrides`) oleh `usePropertyStore`.
- Notifikasi sukses/gagal; bila request gagal, data lokal **tidak** berubah.

---

## 5. Mengimplementasikan pagination

**Komponen:** `src/components/ui/Pagination.jsx`
**Dipakai di:** `src/pages/ProductsPage.jsx` dan `src/pages/UsersPage.jsx`

- 8 item per halaman (`PER_PAGE = 8`).
- Perhitungan `skip = (page - 1) * 8` dikirim ke service.
- Jumlah halaman dihitung dari `total` (`pageCount()` di `src/utils/format.js`).
- Halaman aktif disimpan di URL (`?page=2`), sehingga bisa dibagikan dan tahan
  refresh (`useSearchParams`).
- Komponen menampilkan nomor halaman, elipsis untuk halaman jauh, tombol
  sebelumnya/berikutnya, dan otomatis tidak tampil bila hanya 1 halaman.

---

## 6. Menerapkan protected routes (authorization berbasis token)

**Komponen:** `src/components/ProtectedRoute.jsx`
**Dipakai di:** `src/App.jsx` untuk `/users`, `/users/:id`, `/products/manage`

- Status login dihitung dari keberadaan token:
  `isAuthenticated: Boolean(accessToken) && !isTokenExpired(...)`
  (`src/context/AuthContext.jsx`).
- Belum punya token → dialihkan ke
  `/login?redirect=<halaman>&reason=protected`.
- Token kedaluwarsa (klaim `exp` JWT lewat `tokenExpiry()` /
  `isTokenExpired()`) → dialihkan dengan `reason=expired`, sesi dihapus, dan
  pemeriksaan ulang tiap 30 detik selama aplikasi terbuka.
- Halaman login menampilkan banner alasan, lalu mengembalikan pengguna ke
  halaman semula setelah berhasil masuk.

**Cara memverifikasi:** buka `/users` di jendela incognito → langsung
dialihkan ke halaman login; setelah login, kembali ke `/users`.

---

## 7. Membangun UI yang responsive dan user-friendly

**Responsive** (Tailwind breakpoint `sm`/`lg`):
- Katalog & daftar agen: 1 kolom (mobile) → 2 (tablet) → 4 (desktop).
- Detail properti & halaman kelola: layout 1 kolom di mobile, 2 kolom di
  desktop (`lg:grid-cols-[1.1fr_0.9fr]`, `lg:grid-cols-[1fr_380px]`).
- Navbar dengan menu ringkas dan tautan aktif.

**User-friendly:**
- Skeleton loading, pesan error dengan tombol coba lagi, dan empty state di
  setiap halaman data.
- Pencarian dengan debounce, jumlah hasil ("X unit ditemukan"), dan filter
  jenis properti dengan hitungan (`Rumah (4)`, `Villa (4)`, dst.).
- Notifikasi hasil aksi CRUD (sukses/gagal) dan tombol Reset perubahan lokal.
- Ikon dari `lucide-react`, teks berbahasa Indonesia, serta keterangan asal
  data pada halaman detail.
- Aksesibilitas dasar: label input, `aria-label` pada tombol ikon,
  `role="status"`/`role="alert"` untuk pengumuman ke screen reader.

---

## 8. Menggunakan Git untuk version control dan dokumentasi project

**Version control**
- Riwayat commit bertahap dengan pesan mengikuti Conventional Commits
  (`feat:`, `docs:`, `chore:`), misalnya:

  | Commit | Isi |
  |---|---|
  | `54e206e` | Menghapus artefak `preview.html` dan `build-preview.mjs` |
  | `068130b` | Migrasi ke Fake Store API + mapping katalog properti |
  | `c4cdf4b` | Protected route berbasis token & perbaikan navigasi |
  | `d80021f` | Katalog properti & halaman kelola CRUD |
  | `b6270ba` | README ringkas |
  | `da9e0b6` | Konfigurasi API via `.env` & perlindungan file rahasia |

- `.gitignore` mengecualikan `node_modules`, `dist`, `.env*`
  (kecuali `.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `.npmrc`.
- Remote: `github.com/mraflihakim93/-ASSIGNMENT-Day-26---Muhammad-Rafli-Hakim-RumahImpianku`.

**Dokumentasi**
- `README.md` — cara menjalankan (termasuk `cp .env.example .env`), daftar
  halaman dan rute, tabel endpoint API, penjelasan mapping, struktur folder,
  alur CRUD, serta catatan penting.
- `.env.example` — template konfigurasi tanpa nilai rahasia.
- `ASSIGNMENT.md` (dokumen ini) — penjelasan pemenuhan setiap poin assignment.

---

## Cara menjalankan & memeriksa

```bash
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
npm run build    # build produksi ke dist/
```

| Rute | Perlu login | Isi |
|---|---|---|
| `/` | tidak | Landing page |
| `/products` | tidak | Katalog + filter + pagination |
| `/products/:id` | tidak | Detail properti |
| `/products/manage` | ya | Kelola properti (CRUD) |
| `/users` | ya | Daftar agen + pagination |
| `/users/:id` | ya | Profil agen |
| `/login`, `/register` | tidak | Autentikasi |
