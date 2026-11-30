#RumahImpian — Marketplace Properti

Aplikasi React untuk marketplace properti: katalog rumah, ruko, villa, dan
apartemen**, daftar agen penjual, login/register, dan halaman kelola properti
(CRUD).

Data diambil dari Fake Store API (`https://fakestoreapi.com`) lalu dipetakan
ke tema properti. Fake Store tidak punya data properti, jadi produknya saya mapping dan diubah
menjadi listing rumah/ruko/villa/apartemen

---

## 1. Menjalankan

```bash
npm install
cp .env.example .env   # isi konfigurasi, mis. VITE_API_BASE_URL
npm run dev
```

Buka `http://localhost:5173`.

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan server development |
| `npm run build` | Build produksi ke folder `dist/` |

**Akun demo login:** `johnd` / `m38rmF$`
Ada juga tombol **"Masuk langsung sebagai agen demo"** di halaman login.

---

## 2. Halaman yang tersedia

| URL | Isi |
|---|---|
| `/` | Landing page (hero, properti pilihan, testimoni) |
| `/products` | Katalog properti + filter jenis + pencarian |
| `/products/:id` | Detail properti (mis. `/products/villa-5`) |
| `/products/manage` | Kelola properti: tambah, ubah, hapus (**wajib login**) |
| `/users` | Daftar agen penjual (**wajib login**) |
| `/users/:id` | Profil agen + properti yang ditangani (**wajib login**) |
| `/login`, `/register` | Masuk dan daftar akun |
| `/contact` | Kontak |

---

## 3. Cara kerja data

Semua data katalog dibaca dari `GET /products` lalu dipetakan:

| Kategori Fake Store | Jadi jenis properti | Jumlah |
|---|---|---|
|  Rumah | 4 |
|  Apartemen | 6 |
|  Villa | 4 |
|  Ruko | 6 |

- Dari API dipakai: `id`, `price`, `rating`, `rating.count`.
- Ditambahkan tema properti: judul, lokasi, kamar, luas, sertifikat, foto.
- Harga dikonversi USD → rupiah (kurs 15.800) lewat `usdToIdr()`.
- Kategori e-commerce tidak pernah tampil di UI.

**Endpoint yang dipakai**

| Fitur | Endpoint |
|---|---|
| Katalog, filter, statistik | `GET /products?limit=0` |
| Detail properti | `GET /products/:id` |
| Tambah / ubah / hapus properti | `POST`, `PUT`, `DELETE /products/:id` |
| Daftar & detail agen | `GET /users`, `GET /users/:id` |
| Login | `POST /auth/login` |
| Register | `POST /users` |

> Fake Store hanya **simulasi** untuk `POST/PUT/DELETE`: data tidak tersimpan di
> server. Karena itu hasil CRUD disimpan di `localStorage`
> (`rumahimpian.property-overrides`) agar tetap ada setelah refresh.
> Tombol **Reset** di halaman kelola menghapus semua perubahan lokal.

---

## 4. Struktur folder

```
src/
├── pages/          # Halaman: Home, Products, ProductDetail, ManageProducts, Users, UserDetail, Auth, NotFound
├── components/
│   ├── ui/         # Komponen kecil: Button, Card, Badge, Input, Pagination, Spinner, EmptyState, ErrorState
│   ├── products/   # ProductCard, skeleton, PropertyForm (form tambah/ubah)
│   ├── users/      # UserCard + skeleton
│   └── *.jsx       # Navbar, Footer, Hero, Residences, Testimonials, dll
├── services/       # apiClient (fetch) + service produk, user, auth
├── context/        # AuthContext (login, register, logout)
├── hooks/          # useApi, useDebouncedValue, usePropertyStore
├── data/           # storeTheme.js (mapping & template properti), content.js
├── layouts/        # AppLayout (navbar + footer + proteksi login)
└── utils/          # formatRupiah, formatDate, pageCount, dll
```

---

## 5. Alur CRUD properti

Halaman `/products/manage`:

1. **Tambah** — isi form → `POST /products` → properti baru bergabung ke katalog.
2. **Ubah** — klik Edit → form terisi otomatis → `PUT /products/:id`.
3. **Hapus** — klik Hapus → konfirmasi → `DELETE /products/:id`.
4. **Reset** — hapus semua perubahan lokal, kembali ke data awal API.

Kode utamanya:
- Form: `src/components/products/PropertyForm.jsx`
- Halaman kelola: `src/pages/ManageProductsPage.jsx`
- Penyimpanan perubahan: `src/hooks/usePropertyStore.js`
- Panggilan API: `src/services/index.js` (`productService.create/update/remove`)

---

## 6. Catatan penting

- **Binding input:** semua input dikendalikan React (`value` + `onChange`).
- **Protected route:** `/products/manage` dan `/users*` butuh login. Jika belum
  login, muncul pesan dan tombol menuju halaman login.
- **Loading & error:** setiap halaman punya skeleton, pesan error dengan tombol
  coba lagi, dan empty state.
- **Responsif:** 1 kolom di mobile, 2 di tablet, 4 di desktop.
- **Tidak ada backend sendiri** — semua data dari Fake Store API + `localStorage`.
- **Konfigurasi & rahasia** — URL API dan API key dibaca dari `.env`
  (`VITE_API_BASE_URL`, `VITE_API_KEY`); `.env` di-ignore Git, hanya
  `.env.example` yang ikut di-commit. Jangan pernah menaruh secret di file
  yang di-commit, karena semua variabel `VITE_*` ikut masuk ke bundle client.

---

## 7. Dokumentasi assignment

Penjelasan lengkap pemenuhan setiap poin assignment (React, integrasi API,
authentication, list & detail user, pagination, protected routes, UI responsive,
Git) ada di **[`ASSIGNMENT.md`](./ASSIGNMENT.md)**. Untuk keperluan presentasi,
skrip demo dan bank pertanyaan-jawaban tersedia di **[`PRESENTASI.md`](./PRESENTASI.md)**.

---

## 8. Teknologi

| Library | Fungsi |
|---|---|
| React 18 + Vite | UI & build |
| React Router 6 | Routing & protected route |
| Tailwind CSS 3 | Styling |
| lucide-react | Ikon |

Tanpa state management eksternal — hanya Context API dan custom hooks.
