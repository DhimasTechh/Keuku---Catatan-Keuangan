# KeuKu - Aplikasi Pencatat Keuangan

## 📋 Deskripsi

**KeuKu** adalah aplikasi web responsif untuk mencatat dan mengelola transaksi keuangan pribadi dengan fitur dashboard interaktif, grafik visual, dan export data ke berbagai format.

## ✨ Fitur Utama

### 1. **Input Transaksi**

- Tambah transaksi dengan deskripsi, nominal, jenis (pemasukan/pengeluaran), dan tanggal
- Form validation untuk memastikan data lengkap
- Reset form dengan satu klik

### 2. **Ringkasan Saldo**

"""

# KeuKu — Catatan Keuangan (PHP + MySQL)

README ini menjelaskan cara menjalankan aplikasi KeuKu di lingkungan lokal (XAMPP), struktur file, alur kerja utama, dan instruksi impor database.

## Ringkasan singkat

- Aplikasi ini menggunakan PHP (server-side) dengan MySQL untuk penyimpanan permanen.
- Frontend memakai Bootstrap, Chart.js, SheetJS, html2canvas, dan jsPDF.
- Semua aksi penghapusan/perubahan data dilakukan di server lewat endpoint PHP (mis. `?aksi=hapus` dan `?aksi=hapus_semua`).

## Persiapan & Instalasi di Localhost (XAMPP)

1. Download kode dari GitHub ke folder lokal Anda, mis. `C:\xampp\htdocs\Keuku_Catatan Keuangan`.
2. Nyalakan XAMPP — aktifkan Apache dan MySQL.
3. Buka phpMyAdmin: http://localhost/phpmyadmin
4. Buat database baru dengan nama PERSIS: `db_keuku`.
5. Pada phpMyAdmin pilih database `db_keuku` → tab Import → pilih file `db_keuku.sql` (ada di folder proyek / download) → klik Go/Kirim.
6. Letakkan project pada folder `htdocs` (contoh path di atas) lalu buka: http://localhost/Keuku_Catatan%20Keuangan/index.php

Catatan: pastikan konfigurasi koneksi MySQL di `index.php` cocok (`mysqli_connect("localhost", "root", "", "db_keuku")`). Sesuaikan user/password jika Anda menggunakan kredensial berbeda.

## Struktur file penting

- `index.php` — Halaman utama + semua logic PHP (koneksi DB, insert, delete, truncate, perhitungan saldo, ambil data untuk grafik).
- `script.js` — Interaksi client: modals, export PDF/Excel, notifikasi, kontrol tampilan.
- `style.css` — Styling kustom aplikasi.
- `db_keuku.sql` — Dump database (tabel `riwayat`) untuk impor.

## Skema Database (tabel utama)

Contoh struktur tabel `riwayat` yang digunakan aplikasi:

```sql
CREATE TABLE `riwayat` (
  `idtrx` INT NOT NULL AUTO_INCREMENT,
  `descr` VARCHAR(255) NOT NULL,
  `nominal` BIGINT NOT NULL,
  `jenistrx` VARCHAR(50) NOT NULL,
  `tgltrx` DATE NOT NULL,
  PRIMARY KEY (`idtrx`)
);
```

Jika file `db_keuku.sql` sudah diimpor, tabel akan siap dipakai.

## Alur Kerja Aplikasi (singkat)

1. User mengisi form pada `index.php` dan menekan tombol "Tambah" → POST ke `index.php` → PHP melakukan INSERT ke tabel `riwayat`.
2. Dashboard menghitung total pemasukan/pengeluaran dari database (`SUM(nominal) WHERE jenistrx = 'Pemasukan'` atau 'Pengeluaran').
3. Riwayat menampilkan data dari tabel `riwayat` (query SELECT ORDER BY tgltrx DESC).
4. Hapus satu transaksi: link `index.php?aksi=hapus&id={id}` → server-side DELETE SQL.
5. Hapus semua data: link atau redirect ke `index.php?aksi=hapus_semua` → server-side `TRUNCATE TABLE riwayat` (permanen).
6. Export Excel/PDF: client-side (SheetJS / html2canvas + jsPDF) yang membaca tabel HTML dan memicu download.

## Penjelasan fungsi-fungsi & titik penting kode

- Koneksi DB ada di bagian atas `index.php`:
  - `$koneksi = mysqli_connect("localhost", "root", "", "db_keuku");`
  - Jika koneksi gagal, script akan `die()` dengan pesan.
- Logika DELETE / TRUNCATE:
  - Hapus satu data: `if (isset($_GET['aksi']) && $_GET['aksi'] == 'hapus') { ... DELETE ... }`
  - Hapus semua data: `if (isset($_GET['aksi']) && $_GET['aksi'] == 'hapus_semua') { mysqli_query($koneksi, "TRUNCATE TABLE riwayat"); }`
  - Kedua aksi menjalankan alert JS dan redirect setelah query sukses.
- Insert data: `if (isset($_POST['btnSimpan'])) { ... INSERT INTO riwayat ... }` — pastikan validasi/escape jika diperlukan.
- Penghitungan saldo:
  - `SELECT SUM(nominal) AS total_masuk FROM riwayat WHERE jenistrx = 'Pemasukan'`
  - `SELECT SUM(nominal) AS total_keluar FROM riwayat WHERE jenistrx = 'Pengeluaran'`

## Cara Menggunakan (operasional)

1. Buka: http://localhost/Keuku_Catatan%20Keuangan/index.php
2. Tambah transaksi dengan mengisi form (Deskripsi, Nominal, Jenis, Tanggal) → klik Tambah.
3. Menu Riwayat: lihat, hapus per baris, atau centang beberapa baris (fitur delete multiple bisa ditambahkan).
4. Export: klik Export PDF atau Export Excel → konfirmasi modal → file akan diunduh.
5. Hapus Semua: klik tombol "Hapus Semua" → muncul modal konfirmasi → klik hapus → PHP akan menjalankan `TRUNCATE` (permanen).

## Keamanan & Saran Perbaikan

- Saat ini input dari user dimasukkan langsung ke query string tanpa sanitasi — ini rentan SQL Injection. Segera migrasikan ke prepared statements (mysqli_prepare / PDO).
- Untuk aksi sensitif seperti `hapus_semua`, sebaiknya gunakan POST dan token CSRF, bukan GET.
- Tambahkan backup/restore (export DB) sebelum TRUNCATE.

## Troubleshooting

- Jika tidak bisa terkoneksi ke DB: periksa XAMPP MySQL aktif dan kredensial di `index.php`.
- Jika tabel `riwayat` tidak ada: impor `db_keuku.sql` di phpMyAdmin.
- Jika export tidak berjalan: buka DevTools Console untuk melihat error JavaScript.

## Kontak & Versi

- Last updated: 2025-12-26
- Versi: 1.0

---

Lanjutkan ke `DOKUMENTASI.md` untuk penjelasan kode per-file dan contoh query SQL.
"""
| 2 | Utility Functions | formatRupiah, escapeHtml, loadData, saveData |
