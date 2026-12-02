# Penjelasan Web App Pemesanan Rasanna Daeng

## 1. Gambaran Umum

Rasanna Daeng adalah aplikasi web pemesanan makanan khas Sulawesi yang dibangun sebagai **Single Page Application (SPA)**. Pengguna dapat melihat menu, menambahkan makanan ke keranjang, memilih layanan makan di tempat atau bawa pulang, memakai voucher, melakukan pemesanan, dan melacak status pesanan.

Admin dapat mengelola pesanan, pembayaran, produk, kategori, voucher, pelanggan, laporan, dan pengaturan restoran dari dashboard admin.

Aplikasi menggunakan satu server Node.js untuk menjalankan API dan menyajikan frontend:

```text
Browser React
     |
     | HTTP/JSON + Authorization Bearer Token
     v
Express API Server
     |
     | SQL melalui node:sqlite
     v
Database SQLite (rasannadaeng.db)
```

## 2. Teknologi yang Digunakan

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS 4 |
| Ikon dan animasi | Lucide React dan Motion |
| Backend | Node.js dan Express 4 |
| Database | SQLite melalui modul bawaan `node:sqlite` |
| Autentikasi | Token Bearer bertanda HMAC-SHA256 |
| Penyimpanan upload | Sistem file lokal/disk persistensi |
| Penyimpanan browser | `localStorage` untuk token dan keranjang |
| PDF struk | jsPDF |
| Runtime | TypeScript dijalankan dengan `tsx` |
| Deployment | Render Web Service dengan persistent disk |

## 3. Penjelasan Frontend

### 3.1 Struktur Utama

- `src/main.tsx` memuat React ke halaman HTML.
- `src/App.tsx` menjadi komponen utama dan mengatur tampilan halaman berdasarkan state `currentView`.
- `src/pages/` berisi halaman Beranda, Menu, Riwayat Pesanan, Tentang, dan Dashboard Admin.
- `src/components/` berisi komponen header, footer, keranjang, checkout, autentikasi, detail produk, dan struk.
- `src/context/` menyimpan state global autentikasi dan keranjang.
- `src/types/index.ts` mendefinisikan bentuk data TypeScript.
- `src/utils/` berisi fungsi format mata uang, tanggal, dan status.
- `src/assets/images/` berisi foto produk.

### 3.2 Halaman dan Fitur Pengguna

| Halaman | Fungsi |
|---|---|
| Beranda | Menampilkan menu unggulan, kategori, status restoran, dan navigasi ke halaman menu |
| Menu | Menampilkan seluruh produk, filter kategori, pencarian, detail produk, dan tombol tambah ke keranjang |
| Keranjang | Mengubah jumlah, menambah catatan makanan, menghapus item, dan menerapkan voucher |
| Checkout | Memilih dine-in atau takeaway, meja, metode pembayaran, dan mengirim pesanan |
| Riwayat Pesanan | Melihat pesanan milik akun, status dapur, status pembayaran, dan struk |
| Tentang | Menampilkan informasi restoran, alamat, jam buka, dan kontak |
| Admin | Mengelola pesanan, pembayaran, menu, kategori, pelanggan, voucher, laporan, dan pengaturan |

### 3.3 Context Frontend

#### AuthContext

`AuthContext` menangani:

- registrasi pengguna;
- login dan logout;
- penyimpanan token autentikasi di `localStorage`;
- pemulihan sesi melalui endpoint `/api/auth/me`;
- identifikasi apakah pengguna adalah `customer` atau `admin`;
- quick login akun demo untuk pengujian.

Token dikirim ke endpoint yang dilindungi melalui header:

```http
Authorization: Bearer <token>
```

#### CartContext

`CartContext` menangani isi keranjang dan menyimpannya ke `localStorage` agar tidak hilang saat halaman direfresh.

Data yang dikelola meliputi:

- daftar produk;
- jumlah dan catatan setiap item;
- subtotal;
- kode voucher;
- nilai diskon;
- total harga;
- state modal keranjang dan checkout.

### 3.4 Alur Pemesanan di Frontend

1. Pengguna memilih menu dan menekan tombol tambah.
2. Frontend menyimpan produk ke `CartContext`.
3. Isi keranjang disimpan ke `localStorage`.
4. Pengguna membuka checkout dan memilih:
   - **Dine-in** dengan nomor meja;
   - **Takeaway**;
   - pembayaran tunai atau QRIS.
5. Frontend mengirim daftar `productId`, jumlah, dan catatan ke `POST /api/orders`.
6. Frontend memuat detail pesanan lengkap untuk ditampilkan sebagai struk.
7. Keranjang dikosongkan setelah pesanan berhasil dibuat.

## 4. Penjelasan Backend

Backend berada pada `server.ts`. Server Express menjalankan middleware, autentikasi, API REST, file upload, penyajian frontend, dan server Vite saat pengembangan.

### 4.1 Middleware

- `express.json` memproses body JSON maksimal 10 MB.
- `express.urlencoded` memproses data form.
- `authMiddleware` memvalidasi token dan mengambil data pengguna.
- `adminOnlyMiddleware` memastikan pengguna memiliki role `admin`.
- File hasil upload disajikan melalui route `/uploads`.

### 4.2 Autentikasi

Backend menggunakan dua role:

- `customer`: membuat dan melihat pesanan miliknya;
- `admin`: mengelola pesanan, produk, pembayaran, pelanggan, laporan, dan pengaturan.

Password disimpan sebagai gabungan `salt:hash` menggunakan PBKDF2-SHA512 dengan jumlah iterasi 1000. Token dibuat dari ID pengguna, role, timestamp, dan HMAC-SHA256. Pada server produksi sebaiknya `APP_SECRET` selalu diatur melalui environment variable.

### 4.3 Logika Pesanan

Pembuatan pesanan dilakukan oleh backend secara server-authoritative:

1. Memvalidasi bahwa pengguna telah login.
2. Memeriksa data nama, telepon, tipe layanan, meja, dan metode pembayaran.
3. Mengambil kembali produk dari database berdasarkan `productId`.
4. Mengabaikan harga dan status produk yang dikirim frontend.
5. Mengambil harga, ketersediaan, dan produk aktual dari SQLite.
6. Memvalidasi voucher beserta minimum belanja, kuota, masa berlaku, dan batas diskon.
7. Menghitung subtotal, diskon, dan total di server.
8. Menyimpan pesanan, item pesanan, dan riwayat status dalam satu transaksi database.

Harga yang dikirim dari browser tidak digunakan sebagai acuan pembayaran.

### 4.4 Status Pesanan

Status pesanan yang tersedia:

```text
pending -> confirmed -> preparing -> ready -> completed
   |
   +-> rejected
   |
   +-> cancelled
```

Status pembayaran:

```text
unpaid -> paid
unpaid -> pending_verification -> paid atau rejected
rejected -> pending_verification atau paid
```

Perubahan status divalidasi agar status tidak dapat melompat atau berpindah ke arah yang tidak sah.

## 5. Endpoint API Utama

| Method | Endpoint | Kebutuhan | Fungsi |
|---|---|---|---|
| POST | `/api/auth/register` | Publik | Registrasi pelanggan |
| POST | `/api/auth/login` | Publik | Login |
| GET | `/api/auth/me` | Login | Membaca profil pengguna |
| GET | `/api/categories` | Publik | Mendapatkan kategori |
| POST | `/api/categories` | Admin | Menambah kategori |
| DELETE | `/api/categories/:id` | Admin | Menghapus kategori |
| GET | `/api/products` | Publik | Mendapatkan daftar produk |
| GET | `/api/products/:id` | Publik | Mendapatkan detail produk |
| POST | `/api/products` | Admin | Menambah produk |
| PUT | `/api/products/:id` | Admin | Mengubah produk |
| PATCH | `/api/products/:id/availability` | Admin | Mengubah ketersediaan |
| DELETE | `/api/products/:id` | Admin | Menghapus produk |
| POST | `/api/upload` | Publik/Login | Upload bukti atau gambar |
| GET | `/api/tables` | Publik | Mendapatkan daftar meja |
| GET | `/api/settings` | Publik | Mendapatkan pengaturan restoran |
| PUT | `/api/settings` | Admin | Mengubah pengaturan restoran |
| GET | `/api/promotions` | Publik | Mendapatkan voucher |
| POST | `/api/promotions/verify` | Publik | Memvalidasi voucher |
| POST | `/api/orders` | Login | Membuat pesanan |
| GET | `/api/orders` | Login | Mendapatkan pesanan pelanggan atau seluruh pesanan untuk admin |
| GET | `/api/orders/:id` | Login | Mendapatkan detail pesanan |
| PATCH | `/api/orders/:id/status` | Admin | Mengubah status pesanan |
| PATCH | `/api/orders/:id/payment` | Admin | Memverifikasi atau menolak pembayaran |
| POST | `/api/orders/:id/payment-proof` | Login | Mengunggah bukti QRIS |
| GET | `/api/admin/dashboard` | Admin | Statistik dashboard |
| GET | `/api/admin/reports` | Admin | Laporan penjualan |
| GET | `/api/admin/customers` | Admin | Daftar pelanggan |

## 6. Database dan Skema

Database SQLite tersimpan di:

```text
<DATA_DIR atau folder project>/data/rasannadaeng.db
```

Konfigurasi deployment Render mengatur `DATA_DIR=/var/data`, sehingga data menggunakan persistent disk di `/var/data`.

Database diinisialisasi oleh `src/server/db.ts`. Tabel, foreign key, dan seed data dibuat otomatis saat aplikasi dijalankan.

### 6.1 Tabel `users`

Menyimpan akun pengguna.

| Kolom | Fungsi |
|---|---|
| `id` | ID pengguna |
| `name` | Nama pengguna |
| `email` | Email unik untuk login |
| `phone` | Nomor telepon |
| `password_hash` | Salt dan hash password |
| `role` | `customer` atau `admin` |
| `created_at` | Waktu akun dibuat |

### 6.2 Tabel `categories`

Menyimpan kategori menu seperti makanan utama, camilan, dessert, dan minuman.

### 6.3 Tabel `products`

Menyimpan data menu.

Kolom penting: `id`, `category_id`, `name`, `description`, `price`, `image_url`, `is_available`, `is_featured`, `tag`, `stock`, dan `created_at`.

Relasi: `products.category_id` terhubung ke `categories.id`.

### 6.4 Tabel `tables`

Menyimpan nomor meja, kapasitas, dan status aktif.

### 6.5 Tabel `promotions`

Menyimpan voucher dan aturan diskon.

Kolom penting meliputi jenis diskon, nilai diskon, minimum belanja, batas diskon maksimum, kuota, jumlah penggunaan, masa berlaku, dan status aktif.

### 6.6 Tabel `orders`

Menyimpan data utama pesanan:

- pelanggan dan nomor WhatsApp;
- tipe layanan dine-in atau takeaway;
- nomor meja;
- catatan pesanan;
- subtotal, diskon, kode voucher, dan total;
- status pesanan;
- metode dan status pembayaran;
- bukti QRIS;
- admin yang memverifikasi;
- waktu dibuat dan diperbarui.

Kolom `user_id` terhubung ke `users.id`.

### 6.7 Tabel `order_items`

Menyimpan produk pada setiap pesanan.

Setiap baris menyimpan ID pesanan, ID produk, nama produk, harga saat dipesan, jumlah, catatan, dan subtotal. Relasi `order_id` terhubung ke `orders.id` dengan penghapusan berantai.

Produk disimpan berdasarkan snapshot nama dan harga, sehingga struk tetap merekam harga saat transaksi meskipun produk kemudian berubah.

### 6.8 Tabel `order_status_history`

Merekam setiap perubahan status pesanan dan status pembayaran beserta pelaku, role, catatan, dan waktu perubahan.

### 6.9 Tabel `restaurant_settings`

Menyimpan satu konfigurasi restoran:

- nama dan tagline;
- alamat;
- nomor WhatsApp;
- jam buka;
- gambar QRIS;
- status buka/tutup restoran;
- pengumuman.

## 7. Relasi Database

```text
users 1 -------- banyak orders
                  |
                  +---- banyak order_items ---- product_id
                  |
                  +---- banyak order_status_history

categories 1 -------- banyak products
```

Foreign key diaktifkan dengan `PRAGMA foreign_keys = ON`.

Menghapus pesanan akan menghapus item dan riwayat status terkait karena relasi menggunakan `ON DELETE CASCADE`. Menghapus kategori akan menghapus produk di kategori tersebut.

## 8. Penyimpanan File

Upload disimpan pada folder `uploads` di lokasi data yang sama dengan database:

```text
<DATA_DIR atau project>/data/uploads/
```

Pada deployment Render, lokasi upload berada pada persistent disk sehingga bukti pembayaran dan gambar produk tetap tersedia setelah server restart.

## 9. Menjalankan Aplikasi

### Persyaratan

- Node.js 22.12 hingga sebelum versi 25;
- npm;
- environment variable `APP_SECRET` disarankan untuk keamanan produksi.

### Perintah

```bash
npm install
npm run dev
```

Aplikasi berjalan pada `http://localhost:3000` secara default atau port yang ditentukan oleh environment variable `PORT`.

Build produksi:

```bash
npm run build
npm start
```

Pada mode development, Express memakai middleware Vite. Pada mode production, Express menyajikan folder `dist` sebagai SPA.

### GitHub Pages

GitHub Pages menjalankan mode demo frontend-only. Katalog, login demo, keranjang, checkout, riwayat pesanan, dan dashboard admin memakai data sementara di memori browser; data tersebut hilang setelah halaman dimuat ulang dan tidak dibagikan antar-pengunjung. Mode demo ditujukan untuk mencoba tampilan dan alur, bukan menerima transaksi nyata. Untuk autentikasi dan pesanan bersama yang persisten, gunakan deployment Express/SQLite di Render.

## 10. Akun Demo

Akun bawaan dapat digunakan untuk pengujian:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@rasannadaeng.com` | `admin123` |
| Customer | `customer@rasannadaeng.com` | `daeng123` |

Akun tersebut dibuat otomatis saat tabel `users` masih kosong.

## 11. Ringkasan Alur Lengkap

```text
Pengguna membuka React SPA
        |
        v
Frontend mengambil produk dan kategori dari API
        |
        v
Produk ditambahkan ke CartContext dan localStorage
        |
        v
Pengguna login atau register
        |
        v
Checkout mengirim data pesanan ke Express
        |
        v
Express memvalidasi token dan mengambil produk dari SQLite
        |
        v
Backend menghitung subtotal dan voucher
        |
        v
Pesanan, item, dan riwayat status disimpan dalam transaksi
        |
        v
Frontend menampilkan struk dan riwayat pesanan
        |
        v
Admin memperbarui status pesanan dan verifikasi pembayaran
```
