# Penjelasan Assignment Day 26 — RumahImpian Marketplace

Dokumen ini menjelaskan bagaimana setiap poin assignment dikerjakan di project
ini, beserta bukti berupa file dan baris kode yang bisa diperiksa.

**Ringkasan project:** aplikasi frontend React untuk marketplace properti
"RumahImpian" yang menjual **rumah, ruko, villa, dan apartemen**. Data diambil
dari backend Express + MySQL milik sendiri, lalu dilengkapi autentikasi,
protected route, dan halaman kelola (CRUD).

**Akun demo login:** `sari@rumahimpian.id` / `rahasia123` (Penjual).
Akun lain juga tersedia, lihat `backend/README.md`.

---

## 1. Membangun aplikasi frontend menggunakan React.js

Aplikasi dibangun dengan **React 18 + Vite** dan dipecah menjadi beberapa bagian:
halaman, komponen, hooks, dan service.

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
- **Komponen reusable (bisa dipakai ulang)** lewat props, jadi tidak ada markup
  yang ditulis dua kali.
- **Hooks** untuk mengurus data (`useApi` menangani loading/error/abort).
- **Context API** untuk sesi login, tanpa library state management tambahan.

---

## 2. Mengintegrasikan frontend dengan API (case study mini project)

Frontend mengambil data dari **backend sendiri** (Express + MySQL, folder
`backend/`), sesuai case study marketplace. Backend menyimpan properti di tabel
`products` dan penjual di tabel `users`.

**Bagian yang mengurus API**
- `src/services/apiClient.js` — pembungkus `fetch` dengan `ApiError`,
  `AbortController`, header `Authorization`, dan alamat API dari `.env`
  (`VITE_API_BASE_URL` / `VITE_AUTH_BASE_URL`).
- `src/services/index.js` — `productService`, `userService`, `authService`.
- `src/data/storeTheme.js` — tema & label jenis properti untuk tampilan.

**Endpoint yang dipakai**

| Fitur | Endpoint |
|---|---|
| Katalog, filter, statistik | `GET /api/products` |
| Detail properti | `GET /api/products/:id` |
| Tambah / ubah / hapus | `POST`, `PUT`, `DELETE /api/products` |
| Daftar penjual | `GET /api/sellers` |
| Login | `POST /api/auth/login` |
| Daftar akun | `POST /api/auth/register` |

**Jenis properti**

Katalog berisi empat jenis: **Rumah, Apartemen, Villa, dan Ruko**. Setiap
properti dibaca dari kolom database (`title`, `city`, `price`, `bedrooms`,
`bathrooms`, `area`, `image`) lalu diubah ke bentuk yang dipakai tampilan.

**Penanganan kondisi jaringan:** skeleton loading, `ErrorState` + tombol coba
lagi, `EmptyState`, dan pembatalan request lama dengan `AbortController`.

---

## 3. Mengimplementasikan authentication (register & login)

**File utama:** `src/context/AuthContext.jsx`, `src/components/AuthForm.jsx`,
`src/pages/AuthPage.jsx`, `src/services/index.js` (`authService`).

- **Login** memanggil `POST /api/auth/login`, menyimpan token dari server, lalu
  sesi disimpan di `localStorage` (`rumahimpian.auth`).
- **Register** mengirim `POST /api/auth/register`; akun tersimpan di tabel
  `users` dan bisa langsung dipakai login.
- **Keamanan:** password disimpan sebagai hash (bcrypt) di database, bukan teks
  biasa.
- **Validasi form:** nama minimal 2 karakter, email harus valid, dan password
  minimal 6 karakter, dengan pesan error per field.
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
- Tambah, ubah, dan hapus properti lewat `POST/PUT/DELETE /api/products`.
- `PropertyForm` (`src/components/products/PropertyForm.jsx`) dengan validasi.
- Token login dikirim di header `Authorization`, jadi hanya pengguna yang sudah
  masuk yang bisa mengubah data.
- Notifikasi sukses/gagal; bila request gagal, data tidak berubah.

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
  | `efbdb64` | Menghapus file sisa pratinjau (`preview.html`, `build-preview.mjs`) |
  | `f558be6` | Migrasi ke Fake Store API + mapping katalog properti |
  | `0245ade` | Protected route berbasis token & perbaikan navigasi |
  | `be4b58a` | Katalog properti & halaman kelola CRUD |
  | `911afb3` | README ringkas |
  | `65d703e` | Konfigurasi API via `.env` & perlindungan file rahasia |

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
