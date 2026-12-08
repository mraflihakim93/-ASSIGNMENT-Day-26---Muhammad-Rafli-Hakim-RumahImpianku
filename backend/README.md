# Backend RumahImpian

Ini adalah server API untuk aplikasi RumahImpian. Dibuat dengan Express (Node.js)
dan menyimpan data di MySQL.

Bagian ini dipakai oleh frontend (folder utama project) untuk mengambil katalog,
daftar penjual, dan mengurus login.

## Cara setup (pertama kali)

Ikuti urutan ini:

1. **Salin file pengaturan** lalu isi password MySQL Anda:
   ```bash
   cp .env.example .env
   # buka .env, lalu isi DB_PASSWORD dengan password MySQL Anda
   ```
2. **Pasang library** yang dibutuhkan:
   ```bash
   npm install
   ```
3. **Buat database + isi data contoh** (cukup sekali):
   ```bash
   npm run db:setup
   ```
   Kalau lebih suka lewat DBeaver, jalankan `database/schema.sql` dulu, lalu
   `database/seed.sql`.
4. **Nyalakan server:**
   ```bash
   npm start
   ```
   API jalan di `http://localhost:3000/api`.
   Untuk memastikan semuanya benar, buka `http://localhost:3000/api/health`.
   Kalau muncul `"API & database OK"`, berarti server dan database sudah tersambung.

## Daftar endpoint

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/health` | Cek apakah API dan database hidup |
| POST | `/api/auth/register` | Daftar akun, kirim `{ name, email, password, role? }` |
| POST | `/api/auth/login` | Masuk, kirim `{ email, password }` |
| GET | `/api/auth/me` | Data akun yang sedang login (butuh token) |
| GET | `/api/products` | Daftar properti, bisa difilter `?category=&city=&q=` |
| GET | `/api/products/:id` | Detail satu properti |
| POST | `/api/products` | Tambah properti (butuh login) |
| PUT | `/api/products/:id` | Ubah properti (hanya pemiliknya) |
| DELETE | `/api/products/:id` | Hapus properti (hanya pemiliknya) |
| GET | `/api/products/mine/list` | Properti milik akun yang login |
| GET | `/api/sellers` | Daftar penjual |

## Akun contoh

Data dari `seed.sql` sudah berisi beberapa akun (password `rahasia123`):

| Email | Role |
|---|---|
| `sari@rumahimpian.id` | Penjual |
| `budi@rumahimpian.id` | Penjual |
| `rina@rumahimpian.id` | Pembeli |
