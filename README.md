# RumahImpian — Marketplace Properti

Aplikasi React untuk marketplace properti. Isinya katalog rumah, ruko, villa,
dan apartemen, daftar agen penjual, halaman daftar/masuk, dan halaman untuk
mengelola properti (tambah, ubah, hapus).

Data katalog disimpan di database MySQL sendiri dan diakses lewat backend
Express yang ada di folder `backend/`.

---

## 1. Cara menjalankan

Butuh 2 hal yang jalan bersamaan: **backend** dan **frontend**.

### Backend (database + API)

```bash
cd backend
cp .env.example .env     # lalu isi DB_PASSWORD dengan password MySQL Anda
npm install
npm run db:setup         # membuat database + tabel + data contoh
npm start                # API jalan di http://localhost:3000
```

Cek backend hidup: buka `http://localhost:3000/api/health`.
Kalau muncul `"API & database OK"`, berarti backend dan database sudah tersambung.

### Frontend (tampilan web)

Dari folder utama project:

```bash
npm install
cp .env.example .env     # atau sesuaikan isinya (lihat bagian Konfigurasi)
npm run dev
```

Buka `http://localhost:5173`.

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat versi siap rilis ke folder `dist/` |

---

## 2. Akun untuk mencoba

Data contoh dari `backend/database/seed.sql` berisi beberapa akun (password
semuanya `rahasia123`):

| Email | Role |
|---|---|
| `sari@rumahimpian.id` | Penjual |
| `budi@rumahimpian.id` | Penjual |
| `rina@rumahimpian.id` | Pembeli |

Selain itu, Anda juga bisa membuat akun sendiri lewat halaman `/register`.

---

## 3. Halaman yang tersedia

| URL | Isi |
|---|---|
| `/` | Halaman utama (hero, properti pilihan, testimoni) |
| `/products` | Katalog properti + filter jenis + pencarian |
| `/products/:id` | Detail satu properti |
| `/products/manage` | Kelola properti: tambah, ubah, hapus (**perlu login**) |
| `/users` | Daftar agen penjual (**perlu login**) |
| `/users/:id` | Profil agen + properti yang dijualnya (**perlu login**) |
| `/login`, `/register` | Halaman masuk dan daftar akun |
| `/contact` | Halaman kontak |

---

## 4. Cara kerja data

Ada dua bagian API yang dipakai frontend:

1. **Backend sendiri** (`http://localhost:3000/api`) untuk katalog properti,
   daftar penjual, dan login/daftar. Datanya disimpan di MySQL.
2. Semua request diatur di `src/services/apiClient.js` dan
   `src/services/index.js`.

**Endpoint backend yang dipakai**

| Fitur | Endpoint |
|---|---|
| Cek server | `GET /api/health` |
| Katalog & filter | `GET /api/products` |
| Detail properti | `GET /api/products/:id` |
| Tambah / ubah / hapus properti | `POST`, `PUT`, `DELETE /api/products` |
| Properti milik saya | `GET /api/products/mine/list` |
| Daftar penjual | `GET /api/sellers` |
| Login | `POST /api/auth/login` |
| Daftar akun | `POST /api/auth/register` |
| Profil yang sedang login | `GET /api/auth/me` |

Tambah, ubah, dan hapus properti butuh login. Token login dikirim di header
`Authorization: Bearer <token>`.

---

## 5. Struktur folder

```
backend/            # Server API (Express + MySQL)
├── database/       # schema.sql (struktur tabel) & seed.sql (data contoh)
├── scripts/        # setup-db.js untuk membuat database otomatis
└── src/
    ├── routes/     # endpoint: auth, products, sellers
    ├── middleware/ # pengecekan token login
    └── db.js       # koneksi ke MySQL

src/                # Tampilan web (React)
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

## 6. Alur kelola properti (CRUD)

Halaman `/products/manage`:

1. **Tambah** — isi form lalu simpan → data baru masuk ke database.
2. **Ubah** — klik Edit, form terisi otomatis, ubah lalu simpan.
3. **Hapus** — klik Hapus lalu konfirmasi.

Kode utamanya:
- Form: `src/components/products/PropertyForm.jsx`
- Halaman kelola: `src/pages/ManageProductsPage.jsx`
- Panggilan API: `src/services/index.js` (`productService.create/update/remove`)

---

## 7. Konfigurasi (file `.env`)

Frontend membaca pengaturan dari file `.env` di folder utama:

| Variabel | Isi |
|---|---|
| `VITE_API_BASE_URL` | Alamat API untuk data properti, mis. `http://localhost:3000/api` |
| `VITE_AUTH_BASE_URL` | Alamat API untuk login/daftar, mis. `http://localhost:3000/api` |
| `VITE_API_KEY` | Opsional, kalau API butuh kunci |

Backend membaca pengaturan dari `backend/.env`:

| Variabel | Isi |
|---|---|
| `PORT` | Port server, default `3000` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Pengaturan koneksi MySQL |
| `JWT_SECRET` | Kunci rahasia untuk token login |
| `CORS_ORIGIN` | Alamat frontend yang boleh mengakses API |

> Penting: file `.env` tidak di-commit ke Git (lihat `.gitignore`). Yang ikut
> hanya `.env.example` sebagai contoh. Jangan pernah menaruh password atau kunci
> rahasia di file yang di-commit.

---

## 8. Catatan penting

- **Binding input:** semua input dikendalikan React (`value` + `onChange`).
- **Protected route:** `/products/manage` dan `/users*` butuh login. Kalau belum
  login, muncul pesan dan tombol menuju halaman login.
- **Loading & error:** setiap halaman punya skeleton, pesan error dengan tombol
  coba lagi, dan tampilan kosong saat data tidak ada.
- **Responsif:** 1 kolom di HP, 2 di tablet, 4 di desktop.
- **Penyebab umum error "Tidak bisa menghubungi server":** backend belum jalan,
  atau alamat di `.env` tidak cocok dengan port backend.

---

## 9. Dokumentasi tambahan

Penjelasan tiap poin assignment ada di **[`ASSIGNMENT.md`](./ASSIGNMENT.md)**.
Untuk presentasi, ada skrip dan daftar pertanyaan-jawaban di
**[`PRESENTASI.md`](./PRESENTASI.md)**.

---

## 10. Teknologi

| Library | Fungsi |
|---|---|
| React 18 + Vite | Tampilan & build |
| React Router 6 | Pindah halaman & protected route |
| Tailwind CSS 3 | Styling |
| lucide-react | Ikon |
| Express + MySQL (mysql2) | Backend API & database |

Tanpa state management eksternal — cukup Context API dan custom hooks.
