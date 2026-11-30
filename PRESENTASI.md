# Panduan Presentasi — RumahImpian Marketplace (Day 26)

Dokumen ini berisi **skrip presentasi** yang bisa langsung dibaca, **urutan demo
aplikasi**, dan **bank pertanyaan + jawaban** yang biasanya muncul dari penguji.

**Durasi rekomendasi:** 8–12 menit.

**Sebelum mulai (checklist)**
- [ ] `npm install` sudah dijalankan
- [ ] `cp .env.example .env` sudah dilakukan
- [ ] `npm run dev` berjalan di `http://localhost:5173`
- [ ] Browser dibuka dua jendela: satu **normal** (sudah login), satu
      **incognito** (belum login)
- [ ] `localStorage` jendela normal dibersihkan agar demo menampilkan kondisi awal
- [ ] Akun demo disiapkan: `johnd` / `m38rmF$`

---

## Bagian 1 — Pembukaan (±1 menit)

> "Selamat pagi/siang, saya [nama]. Project saya bernama **RumahImpian**, sebuah
> aplikasi **frontend marketplace properti** yang dibangun dengan **React.js**.
> Aplikasi ini menjual empat jenis properti: **rumah, ruko, villa, dan apartemen**.
>
> Sesuai case study mini project sebelumnya, aplikasi ini mengambil data dari
> **Fake Store API**. Karena Fake Store tidak menyediakan data properti, saya
> memetakan produk e-commerce dari API tersebut ke jenis properti, sehingga
> tampilannya tetap sesuai tema marketplace properti.
>
> Ada delapan hal yang saya kerjakan: React, integrasi API, authentication,
> menampilkan dan mengelola data user, pagination, protected route berbasis
> token, UI responsive, dan penggunaan Git."

---

## Bagian 2 — Arsitektur & Struktur (±1,5 menit)

> "Saya pakai **React 18 dengan Vite**, styling **Tailwind CSS**, routing
> **React Router 6**, dan ikon dari **lucide-react**. Tidak ada library state
> management eksternal — cukup **Context API** dan beberapa custom hook.

Struktur folder yang penting:

```
src/
├── pages/        → 8 halaman (Home, Products, ProductDetail, ManageProducts,
│                   Users, UserDetail, Auth, NotFound)
├── components/   → ui/ (Button, Card, Badge, Input, Pagination, ...)
│                   products/, users/, Navbar, Hero, Footer, ProtectedRoute
├── services/     → apiClient.js (wrapper fetch) + productService,
│                   userService, authService
├── context/      → AuthContext.jsx (login, register, logout, sesi)
├── hooks/        → useApi, useDebouncedValue, usePropertyStore
├── data/         → storeTheme.js (mapping API → properti)
└── utils/        → formatRupiah, pageCount, dll
```

> "Pemisahan ini penting supaya komponen hanya mengurus tampilan, sedangkan
> logika pengambilan data ada di **service**, dan logika status ada di **hook**."

**Alur data satu arah:**

```
Halaman → useApi/usePropertyStore → services → apiClient → Fake Store API
                                                        ↓
                                          data dipetakan jadi properti → UI
```

---

## Bagian 3 — Integrasi API (case study) (±2 menit)

> "Semua request lewat satu pintu, yaitu `src/services/apiClient.js`. Di sana ada
> wrapper `fetch` yang otomatis menambahkan header, menangani error jadi
> `ApiError`, dan mendukung **AbortController** supaya request lama bisa
> dibatalkan saat pengguna pindah halaman."

Endpoint yang saya gunakan:

| Fitur | Endpoint |
|---|---|
| Katalog properti | `GET /products?limit=0` |
| Detail properti | `GET /products/:id` |
| Tambah, ubah, hapus | `POST`, `PUT`, `DELETE /products/:id` |
| Daftar & detail agen | `GET /users` |
| Login | `POST /auth/login` |
| Register | `POST /users` |

> "Ini bagian penting untuk presentasi: **mapping**. Fake Store hanya punya
> empat kategori: men's clothing, women's clothing, jewelery, electronics. Saya
> petakan satu per satu:"

| Kategori API | Jadi jenis properti | Unit |
|---|---|---|
| `men's clothing` | Rumah | 4 |
| `women's clothing` | Apartemen | 6 |
| `jewelery` | Villa | 4 |
| `electronics` | Ruko | 6 |

> "Dari API saya tetap ambil **id, harga, rating, dan jumlah ulasan**. Lalu saya
> tambahkan atribut tema properti: judul, lokasi, jumlah kamar, luas, sertifikat,
> dan foto. Harga dolar dikonversi ke rupiah dengan kurs 15.800 lewat fungsi
> `usdToIdr`. File utamanya `src/data/storeTheme.js`, fungsi `mapProduct`.
>
> Hasil mapping juga saya cache 60 detik, supaya membuka katalog lalu detail
> tidak memanggil API berulang kali. Ini optimasi yang bisa saya jelaskan kalau
> ditanya soal performa."

---

## Bagian 4 — Authentication (±1,5 menit)

> "Saya mengimplementasikan **register dan login** lengkap."

- **Login:** form → `POST /auth/login` → API mengembalikan **token JWT**. Token
  itu saya simpan di `localStorage` dengan key `rumahimpian.auth`, dan status
  login dihitung dari ada/tidaknya token.
- **Profil pengguna:** dari token saya baca field `sub` (id user), lalu ambil
  profil lewat `GET /users/:id` dan menampilkannya sebagai data agen.
- **Register:** `POST /users` (di Fake Store ini hanya simulasi), dan saya juga
  menyimpan akun secara lokal supaya langsung bisa dipakai login.
- **Keamanan password:** password akun lokal **tidak disimpan apa adanya**.
  Saya hash pakai **SHA-256 + salt** (`hashPassword`), dan saat login
  membandingkan hash-nya.
- **Validasi:** username minimal 4 karakter, password minimal 6, email harus
  valid, dengan pesan error per kolom.
- **Umpan balik:** banner hijau untuk sukses, merah untuk gagal.
- **Akun demo:** `johnd` / `m38rmF$`, plus tombol "Masuk langsung sebagai agen
  demo" supaya demo tidak perlu mengetik.

---

## Bagian 5 — Data user: list & detail + kelola (±2,5 menit)

> "Ini dua halaman yang saya sebut pada poin 'menampilkan dan mengelola data
> user'."

**Daftar agen — `/users`**
- Menampilkan **10 agen penjual** dalam grid kartu: foto, nama, username, kota,
  dan spesialisasi.
- Ada **pencarian** nama/email/kota dengan **debounce 450 milidetik**, jadi API
  tidak dipanggil setiap ketukan tombol.
- Ada tiga kondisi UI: **loading** (skeleton), **error** (tombol coba lagi), dan
  **kosong** (tombol hapus pencarian).

**Detail agen — `/users/:id`**
- Profil lengkap: badge terverifikasi, wilayah layanan, email, telepon, status
  respons, dan daftar properti yang ditangani.
- Kalau ID tidak ada, tampil pesan **404** yang ramah, bukan layar putih.

**Kelola properti — `/products/manage` (CRUD)**
- Form untuk **tambah** properti (`POST /products`).
- Tombol **Edit** mengisi form otomatis lalu **ubah** (`PUT /products/:id`).
- Tombol **Hapus** dengan konfirmasi (`DELETE /products/:id`).
- Ada kartu statistik: total listing, jumlah yang ditambahkan, diubah, dihapus.
- **Catatan jujur yang bagus untuk disampaikan:** endpoint tulis Fake Store
  hanya simulasi — data tidak benar-benar tersimpan di server. Karena itu hasil
  perubahan saya simpan di `localStorage` lewat hook `usePropertyStore`, supaya
  tetap terlihat setelah refresh. Tombol **Reset** mengembalikan ke data awal.
- Kalau request gagal (misal jaringan putus), data lokal **tidak** berubah dan
  muncul pesan error — ini supaya UI tidak berbohong ke pengguna.

---

## Bagian 6 — Pagination (±45 detik)

> "Pagination ada di halaman katalog dan daftar agen. Saya tampilkan **8 item per
> halaman**. Nilai `skip` dihitung dari halaman aktif: `(page - 1) × 8`, lalu
> dikirim ke API. Jumlah halaman dihitung dari total data.
>
> Yang membuatnya nyaman: **nomor halaman disimpan di URL**, jadi `?page=2`
> bisa di-refresh dan dibagikan tanpa kehilangan posisi. Komponennya reusable
> dan otomatis sembunyi kalau data hanya satu halaman."

---

## Bagian 7 — Protected route berbasis token (±1 menit)

> "Ada tiga halaman yang hanya boleh dibuka setelah login: daftar agen, detail
> agen, dan kelola properti. Saya membuat komponen **`ProtectedRoute`**.
>
> Kalau belum punya token, pengguna langsung dialihkan ke halaman login dengan
> membawa tujuan semula: `/login?redirect=/users&reason=protected`. Setelah
> login berhasil, dia otomatis dikembalikan ke halaman yang tadi dituju.
>
> Saya juga mengecek **kedaluwarsa token**. Token JWT punya klaim `exp`; kalau
> sudah lewat, sesi dihapus dan pengguna diarahkan dengan `reason=expired`
> dengan pesan 'Sesi Anda sudah berakhir'. Pengecekan berjalan juga tiap 30
> detik selama aplikasi terbuka."

---

## Bagian 8 — UI responsive & user-friendly (±45 detik)

> "Layout saya buat **mobile-first**. Katalog: 1 kolom di HP, 2 di tablet, 4 di
> desktop. Detail dan halaman kelola: 1 kolom di HP, 2 kolom di desktop.
>
> Untuk kenyamanan: skeleton saat memuat, pesan error dengan tombol coba lagi,
> empty state, filter jenis properti dengan hitungan seperti 'Rumah (4)',
> notifikasi sukses/gagal, dan teksnya berbahasa Indonesia.
>
> Aksesibilitas dasar juga saya terapkan: setiap input punya label, tombol ikon
> punya `aria-label`, dan pesan status memakai `role="status"` atau
> `role="alert"` agar dibacakan screen reader."

---

## Bagian 9 — Git & dokumentasi (±45 detik)

> "Saya memakai Git dengan **commit bertahap** dan pesan mengikuti konvensi
> `feat`, `docs`, `chore`. Contohnya commit untuk integrasi API, untuk auth,
> untuk katalog, dan untuk dokumentasi.
>
> File rahasia diamankan: `.env` dan kunci (`.pem`, `.key`) masuk `.gitignore`,
> dan konfigurasi API saya baca dari environment variable `VITE_API_BASE_URL`
> dengan template `.env.example` yang ikut di-commit.
>
> Dokumentasi ada dua: **README.md** untuk cara menjalankan dan struktur, dan
> **ASSIGNMENT.md** yang memetakan setiap poin tugas ke file yang
> mengerjakannya. Kode juga sudah ter-push ke GitHub."

---

## Bagian 10 — Demo langsung (±3 menit, urutannya penting)

Ikuti urutan ini agar cerita presentasi terasa mengalir.

1. **Landing page `/`** — "Ini landing page marketplace properti."
2. **Katalog `/products`** — tunjukkan 20 unit, chip `Rumah (4)`, `Ruko (6)`,
   `Villa (4)`, `Apartemen (6)`; klik satu kartu → halaman detail.
3. **Detail `/products/villa-5`** — tunjukkan harga rupiah, kamar, fasilitas,
   dan catatan sumber data.
4. **Pagination** — ganti halaman; tunjukkan URL berubah jadi `?page=2`.
5. **Coba halaman terlindungi tanpa login** — di jendela **incognito** buka
   `/users` → langsung ke halaman login dengan banner alasan.
6. **Login demo** — klik "Masuk langsung sebagai agen demo" → otomatis kembali
   ke `/users`.
7. **Daftar agen `/users`** — tunjukkan kartu agen + pencarian.
8. **Detail agen `/users/3`** — profil + properti yang ditangani → klik salah
   satu menuju detail properti.
9. **Kelola `/products/manage`** — tambah satu properti (isi form, simpan,
   item muncul dengan badge "baru"), lalu Edit harganya, lalu Hapus, lalu
   **Reset** untuk mengembalikan.
10. **Responsive** — kecilkan jendela browser (atau buka device toolbar) untuk
    menunjukkan grid berubah 4 → 2 → 1 kolom.
11. **Git** — buka terminal: `git log --oneline -6` untuk menunjukkan riwayat
    commit bertahap.

**Tips demo aman:** kalau demo gagal karena jaringan, tunjukkan bahwa aplikasi
menampilkan **ErrorState dengan tombol coba lagi** — itu justru bukti penanganan
error, bukan kegagalan.

---

## Bagian 11 — Penutup (±30 detik)

> "Ringkasnya, RumahImpian adalah aplikasi React yang mengintegrasikan Fake
> Store API lewat proses mapping ke katalog properti, punya autentikasi dengan
> token dan protected route, menampilkan serta mengelola data user dengan
> pagination, responsif di semua ukuran layar, dan dikembangkan dengan Git serta
> dokumentasi yang jelas. Terima kasih, saya siap menerima pertanyaan."

---

## Bank pertanyaan & jawaban

**1. "Kenapa memakai Fake Store API padahal ini marketplace properti?"**
> "Fake Store API adalah case study yang ditetapkan. Karena API itu tidak punya
> data properti, saya membuat layer mapping di `storeTheme.js`: kategori produk
> dipetakan ke rumah/apartemen/villa/ruko, sementara id, harga, dan rating tetap
> dari API. Jadi data tetap live dari API, tapi tampilannya sesuai tema."

**2. "Kalau datanya bukan properti, bukankah itu data palsu?"**
> "Betul, saya sampaikan terbuka. Karena itu di halaman detail ada keterangan
> sumber data, dan seluruh perubahan CRUD saya simpan eksplisit di
> `localStorage` karena endpoint tulis Fake Store hanya simulasi. Kalau nanti
> memakai backend sungguhan, cukup ganti isi `productService` tanpa mengubah UI."

**3. "Bagaimana cara kerja token-nya? Disimpan di mana?"**
> "Token JWT dari `POST /auth/login` disimpan di `localStorage` dengan key
> `rumahimpian.auth`. Status login = ada token dan token belum kedaluwarsa.
> Kekurangannya, `localStorage` bisa dibaca JavaScript lain di origin yang sama;
> solusi produksinya memakai **httpOnly cookie** dari backend."

**4. "Apakah password aman?"**
> "Untuk akun lokal saya tidak menyimpan password, tapi hash SHA-256 dengan
> salt. Yang perlu jujur: otentikasi tetap harus divalidasi backend; di frontend
> ini adalah simulasi untuk memenuhi kebutuhan tugas."

**5. "Kenapa protected route-nya bukan di server?"**
> "Protected route di sini adalah **client-side guard** untuk UX: halaman
> terlindungi tidak dirender tanpa token. Lapisan kedua yang seharusnya ada
> adalah backend menolak request tanpa token valid (401). Fake Store tidak
> menyediakan itu, jadi saya catat sebagai batasan."

**6. "Pagination-nya server-side atau client-side?"**
> "Saya kirim `limit` dan `skip` ke service. Fake Store tidak punya parameter
> halaman untuk semua endpoint, jadi pemotongan dilakukan di layer service
> setelah data diambil dan di-mapping. Halaman aktif disimpan di URL
> (`?page=2`)."

**7. "Bagaimana aplikasi menangani error dan loading?"**
> "Ada hook `useApi` yang mengelola tiga state: `loading`, `error`, `data`,
> plus `AbortController` untuk membatalkan request lama. UI-nya menampilkan
> skeleton saat loading, `ErrorState` dengan tombol coba lagi, dan `EmptyState`
> kalau hasil kosong."

**8. "Kenapa ada dua kali request ke API saat buka detail?"**
> "Awalnya iya, lalu saya perbaiki: hasil mapping di-cache 60 detik, jadi
> katalog dan detail memakai cache yang sama. Setelah operasi tulis, cache
> dibersihkan (`invalidateProductCache`)."

**9. "Apa yang paling sulit?"**
> "Memetakan data produk e-commerce ke properti supaya katalognya konsisten —
> termasuk memastikan setiap unit punya judul unik dan id unik (`villa-5`,
> `ruko-16`) padahal API memakai id 1–20 yang berulang."

**10. "Apa yang akan diperbaiki kalau waktunya lebih?"**
> "Menambahkan testing (Vitest + React Testing Library), mengganti
> `window.confirm` dengan modal yang bisa di-style, dan menyiapkan backend
> sederhana agar CRUD benar-benar persisten dan token divalidasi di server."

**11. "Di mana bagian yang membuktikan 'mengelola data user'?"**
> "Ada dua tingkat: **data agen** di `/users` dan `/users/:id` (list, detail,
> pencarian), serta **pengelolaan data** berupa CRUD properti di
> `/products/manage` dengan form tambah, edit, hapus, dan notifikasi."

**12. "Bagaimana memastikan tampilannya responsive?"**
> "Semua halaman memakai breakpoint Tailwind `sm` dan `lg`. Katalog 1→2→4
> kolom, detail dan kelola 1→2 kolom. Saya juga menguji dengan mengecilkan
> jendela browser saat demo."

---

## Ringkasan satu baris per poin (untuk slide)

| No | Poin assignment | Bukti singkat |
|---|---|---|
| 1 | React.js | React 18 + Vite, 8 halaman, komponen reusable, hooks, Context |
| 2 | Integrasi API | `apiClient.js` + `productService/userService/authService`, mapping di `storeTheme.js` |
| 3 | Authentication | `AuthContext.jsx`: login JWT, register, hash password, validasi |
| 4 | Data user list & detail | `/users`, `/users/:id`, plus CRUD `/products/manage` |
| 5 | Pagination | `Pagination.jsx`, 8 item/halaman, `skip = (page-1)*8`, state di URL |
| 6 | Protected routes | `ProtectedRoute.jsx`, redirect + alasan `protected`/`expired` |
| 7 | UI responsive | Tailwind 1→2→4 kolom, skeleton, error state, empty state |
| 8 | Git & dokumentasi | commit bertahap, `.gitignore` untuk secret, README + ASSIGNMENT.md |
