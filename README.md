# RumahImpian — Marketplace Properti

Aplikasi web untuk jual-beli properti. Ada katalog rumah, ruko, villa, dan
apartemen, daftar penjual, halaman masuk/daftar akun, dan halaman untuk mengelola
properti (tambah, ubah, hapus).

**Web Deploy:** https://rumahimpianrindu.netlify.app/

---

## Akun untuk uji coba

Situs live memakai data contoh dari **Fake Store API**, jadi bisa langsung masuk
tanpa daftar:

| Peran | Email | Password |
|---|---|---|
| Penjual | `john@gmail.com` | `m38rmF$` |
| Pembeli | `morrison@gmail.com` | `83r5^_` |

Akun **Penjual** bisa membuka halaman kelola untuk tambah/ubah/hapus properti.
Akun **Pembeli** bisa melihat katalog dan profil penjual. Kalau mau,
Anda juga bisa membuat akun baru lewat halaman **Daftar**.

> Catatan: karena versi live ini berjalan tanpa server database, akun yang Anda
> daftar dan properti yang Anda ubah hanya tersimpan di browser yang dipakai.

---

## Cara menjalankan di komputer

Butuh Node.js (versi 18 ke atas).

```bash
npm install
cp .env.example .env
npm run dev
```

Lalu buka `http://localhost:5173`.

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat versi siap rilis ke folder `dist/` |
| `npm run preview` | Melihat hasil build di lokal |

---

## Halaman yang tersedia

| URL | Isi |
|---|---|
| `/` | Halaman utama (hero, properti pilihan, testimoni) |
| `/products` | Katalog properti + filter jenis + pencarian |
| `/products/:id` | Detail satu properti |
| `/products/manage` | Kelola properti: tambah, ubah, hapus (**perlu login sebagai Penjual**) |
| `/users` | Daftar penjual (**perlu login**) |
| `/users/:id` | Profil penjual + properti yang dijualnya (**perlu login**) |
| `/login`, `/register` | Halaman masuk dan daftar akun |
| `/contact` | Halaman kontak |
| `/akun` | Halaman akun pengguna yang sedang login |

---

## Cara kerja data

Secara default aplikasi berjalan dalam **mode frontend saja** (`VITE_LOCAL_MODE=true`):

- **Katalog** diambil dari Fake Store API (`fakestoreapi.com/products`) lalu
  diubah menjadi daftar properti.
- **Akun** diambil dari Fake Store API (`fakestoreapi.com/users`), atau dibuat
  sendiri lewat halaman daftar.
- **Perubahan properti** (CRUD) disimpan di `localStorage` browser, jadi tetap
  ada setelah refresh tapi hanya di perangkat itu.

Kalau mau memakai backend sendiri (Express + MySQL), ada di folder `backend/`.
Set `VITE_LOCAL_MODE=false` dan isi `VITE_API_BASE_URL` / `VITE_AUTH_BASE_URL`
di `.env`.

**Endpoint backend (kalau dipakai)**

| Fitur | Endpoint |
|---|---|
| Cek server | `GET /api/health` |
| Katalog & filter | `GET /api/products` |
| Detail properti | `GET /api/products/:id` |
| Tambah / ubah / hapus | `POST`, `PUT`, `DELETE /api/products` |
| Daftar penjual | `GET /api/sellers` |
| Login / daftar | `POST /api/auth/login`, `POST /api/auth/register` |

---

## Struktur folder

```
src/                # Tampilan web (React)
├── pages/          # Halaman: Home, Products, ProductDetail, ManageProducts, Users, dll
├── components/
│   ├── ui/         # Komponen kecil: Button, Card, Input, Pagination, Spinner, dll
│   ├── products/   # ProductCard, skeleton, PropertyForm
│   └── users/      # UserCard + skeleton
├── services/       # apiClient, service produk/user/auth, penyimpanan lokal
├── context/        # AuthContext (login, register, logout)
├── hooks/          # useApi, useDebouncedValue, usePropertyStore
├── data/           # storeTheme.js (tema & template properti), content.js
├── layouts/        # AppLayout (navbar + footer)
└── utils/          # formatRupiah, formatDate, pageCount, dll

backend/            # (opsional) API Express + MySQL
├── database/       # schema.sql & seed.sql
├── scripts/        # setup-db.js
└── src/            # routes, middleware, koneksi database
```

---

## Alur kelola properti (CRUD)

Halaman `/products/manage` (perlu login sebagai Penjual):

1. **Tambah** — isi form di samping, lalu klik "Tambah listing".
2. **Ubah** — klik tombol Edit pada salah satu properti, ubah datanya, simpan.
3. **Hapus** — klik tombol Hapus, lalu konfirmasi.

Kode utamanya ada di `src/pages/ManageProductsPage.jsx` dan
`src/components/products/PropertyForm.jsx`.

---

## Konfigurasi (file `.env`)

Salin dari `.env.example`, lalu sesuaikan:

| Variabel | Isi |
|---|---|
| `VITE_LOCAL_MODE` | `true` = jalan tanpa backend (data di browser). `false` = pakai backend. |
| `VITE_API_BASE_URL` | Alamat API data properti (kalau tidak mode lokal) |
| `VITE_AUTH_BASE_URL` | Alamat API login (kalau tidak mode lokal) |
| `VITE_API_KEY` | Opsional, kalau API butuh kunci |

File `.env` tidak ikut di-commit ke Git. Jangan pernah menaruh password atau
kunci rahasia di file yang di-commit.

---

## Deploy

Situs ini di-deploy ke Netlify dari repository GitHub ini dengan pengaturan:

- **Build command:** `npm run build`
- **Publish directory:** `dist`

Pengaturan itu sudah ada di `netlify.toml`, jadi cukup hubungkan repo ke Netlify
lalu deploy.

---

## Teknologi

| Library | Fungsi |
|---|---|
| React 18 + Vite | Tampilan dan build |
| React Router 6 | Pindah halaman dan protected route |
| Tailwind CSS 3 | Styling |
| lucide-react | Ikon |

Untuk dokumentasi assignment dan skrip presentasi, lihat
[`ASSIGNMENT.md`](./ASSIGNMENT.md) dan [`PRESENTASI.md`](./PRESENTASI.md).
