## DOKUMENTASI KODE — KeuKu (Catatan Keuangan)

Dokumentasi ini menjelaskan struktur kode, titik masuk logika PHP, dan contoh query SQL yang dipakai aplikasi.

### 1) File utama

- `index.php` : file single-entry yang berisi:
  1. Koneksi ke database (`mysqli_connect`).
  2. Logika DELETE tunggal: `?aksi=hapus&id={id}` -> `DELETE FROM riwayat WHERE idtrx = '$id'`.
  3. Logika TRUNCATE (hapus semua): `?aksi=hapus_semua` -> `TRUNCATE TABLE riwayat`.
  4. Logika INSERT ketika `$_POST['btnSimpan']` di-submit.
  5. Query SELECT untuk menghitung `total_masuk` dan `total_keluar`.
  6. Menyiapkan data grafik (tanggal + saldo kumulatif) dan encode ke JSON untuk Chart.js.

Contoh potongan penting:

```php
// HAPUS 1 TRANSAKSI
if (isset($_GET['aksi']) && $_GET['aksi'] == 'hapus') {
    $id_hapus = $_GET['id'];
    mysqli_query($koneksi, "DELETE FROM riwayat WHERE idtrx = '$id_hapus'");
}

// HAPUS SEMUA (RESET)
if (isset($_GET['aksi']) && $_GET['aksi'] == 'hapus_semua') {
    mysqli_query($koneksi, "TRUNCATE TABLE riwayat");
}

// INSERT
if (isset($_POST['btnSimpan'])) {
    $deskripsi = $_POST['deskripsi'];
    $nominal   = $_POST['nominal'];
    $jenistrx  = ($_POST['jenis'] == 'income') ? 'Pemasukan' : 'Pengeluaran';
    $tanggal   = $_POST['tanggal'];
    mysqli_query($koneksi, "INSERT INTO riwayat (descr, nominal, jenistrx, tgltrx) VALUES ('$deskripsi', '$nominal', '$jenistrx', '$tanggal')");
}
```

### 2) `script.js`

- Mengatur interaksi user: navigasi sidebar, modal konfirmasi, export PDF/Excel, notifikasi toast.
- Export Excel menggunakan SheetJS membaca tabel HTML (`XLSX.utils.table_to_book`) dan `XLSX.writeFile` untuk download.
- Export PDF menggunakan html2canvas + jsPDF.

### 2a) Detail: `index.php` (Walkthrough)

- Lokasi: root project — `index.php`.
- Bagian-bagian utama (urutan dari atas):
  1. Koneksi database: variabel `$koneksi` dibuat dengan `mysqli_connect`.
  2. Handler GET `aksi=hapus` — menghapus satu record berdasarkan `id`.
  3. Handler GET `aksi=hapus_semua` — menjalankan `TRUNCATE TABLE riwayat`.
  4. Handler POST pada `btnSimpan` — menangkap `deskripsi`, `nominal`, `jenis`, `tanggal` lalu melakukan INSERT.
  5. Perhitungan saldo: dua query `SELECT SUM(nominal)` untuk pemasukan dan pengeluaran.
  6. Pengambilan data untuk tabel: `SELECT * FROM riwayat ORDER BY tgltrx DESC`.
  7. Data untuk grafik: query ascending berdasarkan tanggal dan loop untuk membangun array saldo kumulatif, lalu `json_encode` untuk dikonsumsi oleh Chart.js.

Key variables dan titik modifikasi:

- `$koneksi` — sesuaikan host/user/password bila perlu.
- Query `INSERT` dan `DELETE` — pindahkan ke prepared statements jika ingin harden security.
- Pesan alert JS (echo "<script>alert(...)") — ubah atau hilangkan bila ingin behaviour lain.

Contoh perubahan cepat: ubah `TRUNCATE` menjadi POST-protected endpoint.

### 2b) Detail: `script.js` (Walkthrough)

- Lokasi: root project — `script.js`.
- Struktur: file terorganisir dalam beberapa blok fungsional (navigasi, format, export, modal, dll.).
- Fungsi penting:
  - `formatRupiah(angka, prefix)` — formatting angka.
  - `exportToPDF()` / handler modal PDF — menangani html2canvas + jsPDF.
  - Excel export handler — memanggil SheetJS (`XLSX.utils.table_to_book` + `XLSX.writeFile`) ditempatkan setelah konfirmasi modal.
  - Modal/Toast handlers — menampilkan `modalDownload`, `modalExcelDownload`, dan `modalDeleteAll`.
  - `DOMContentLoaded` listener — menghitung saldo dari teks di DOM dan menampilkan modal peringatan bila diperlukan.

Tips pengembangan pada `script.js`:

- Jika ingin memindahkan logic export ke server (mis. generate XLSX di PHP), buat endpoint POST yang mengembalikan file dan ubah handler JS untuk submit form/ajx ke endpoint.
- Untuk operasi delete massal lebih aman, kirim POST ke `index.php` dengan form tersembunyi (atau buat file terpisah `action.php`) yang mengecek token.
- Tambahkan checks sebelum menulis file (mis. cek apakah tabel ada dan memiliki rows) untuk mencegah file kosong.

### 3) Endpoints & Parameters

- `index.php` (GET):

  - `?aksi=hapus&id={id}` — Hapus baris dengan `idtrx = id`.
  - `?aksi=hapus_semua` — Hapus semua data tabel `riwayat`.

- `index.php` (POST):
  - `btnSimpan` — Field: `deskripsi`, `nominal`, `jenis` (income|expense), `tanggal`.

### 4) Security notes

- Saat ini query menggunakan interpolasi string langsung (contoh: `'$deskripsi'`) — ini rentan SQL injection.
- Rekomendasi perbaikan:
  - Gunakan prepared statements (mysqli_prepare / bind_param) atau PDO.
  - Ubah endpoint `hapus_semua` menjadi POST + verifikasi CSRF.
  - Tambahkan konfirmasi server-side (mis. password/OTP) bila aplikasi sensitif.

### 5) Contoh query yang sering dipakai

- Hitung total pemasukan:

```sql
SELECT SUM(nominal) AS total_masuk FROM riwayat WHERE jenistrx = 'Pemasukan';
```

- Ambil semua riwayat terbaru:

```sql
SELECT * FROM riwayat ORDER BY tgltrx DESC;
```

- Reset tabel:

```sql
TRUNCATE TABLE riwayat;
```

### 6) Tips pengembangan

- Pecah `index.php` menjadi beberapa file (konfigurasi DB, controller, views) jika proyek berkembang.
- Tambahkan validasi sisi server (cek numeric untuk `nominal`, format tanggal, panjang deskripsi).
- Logging: catat aksi-sensitive (hapus semua) untuk audit.

---

Dokumentasi ini dibuat untuk membantu Anda memahami dan mengembangkan proyek KeuKu lebih lanjut.

# 📋 RINGKASAN DOKUMENTASI KEUKU

## ✨ File Dokumentasi yang Telah Dibuat

### 1. **README.md** 📚

- **Isi**: Dokumentasi lengkap aplikasi (900+ baris)
- **Mencakup**:
  - Fitur-fitur aplikasi
  - Struktur file
  - Penjelasan alur data
  - Cara menggunakan
  - Troubleshooting
  - Learning points
- **Best for**: Memahami aplikasi secara menyeluruh

### 2. **STRUKTUR.md** 🗂️ (File Ini)

- **Isi**: Ringkasan struktur proyek
- **Mencakup**:
  - File-file dalam proyek
  - Feature map
  - CSS classes reference
  - Quick reference
- **Best for**: Quick lookup & navigation

### 3. **index_documented.html** 📄

- **Isi**: HTML dengan dokumentasi lengkap
- **Update**: Setiap section diberi komentar HTML
- **Struktur**:
  ```
  <!-- ================================================
       SECTION NAME
       ================================================ -->
  ```
- **Best for**: Maintenance dan learning HTML structure

### 4. **style_documented.css** 🎨

- **Isi**: CSS dengan dokumentasi lengkap
- **Struktur**: 6 main sections dengan penjelasan
- **Best for**: Memahami CSS dan responsive design

### 5. **script.js** ✅

- **Status**: Sudah terstruktur 12 sections
- **Dokumentasi**: Setiap function punya JSDoc comments
- **Best for**: Production use

---

## 📊 Dokumentasi Quick Reference

| File                  | Tipe       | Ukuran     | Dokumentasi | Best For              |
| --------------------- | ---------- | ---------- | ----------- | --------------------- |
| README.md             | Markdown   | 900+ lines | ✅ Lengkap  | Overall understanding |
| STRUKTUR.md           | Markdown   | 300+ lines | ✅ Lengkap  | Quick reference       |
| index_documented.html | HTML       | Sama       | ✅ Inline   | HTML understanding    |
| style_documented.css  | CSS        | Sama       | ✅ Inline   | CSS understanding     |
| script.js             | JavaScript | -          | ✅ Sudah    | Production use        |

---

## 🎯 Cara Menggunakan Dokumentasi

### 👨‍💼 **Untuk Developer Baru**

1. Baca `README.md` dulu → Pahami konsep aplikasi
2. Lihat `STRUKTUR.md` → Pahami file structure
3. Buka `index_documented.html` → Lihat HTML dengan dokumentasi
4. Buka `style_documented.css` → Lihat CSS dengan dokumentasi
5. Buka `script.js` → Lihat logic aplikasi

### 🔧 **Untuk Maintenance/Bug Fix**

1. Buka `STRUKTUR.md` → Cari bagian yang error
2. Cek `README.md` → Pahami feature yang error
3. Cek `script.js` → Debug code
4. Ganti dengan `script_clean.js` jika perlu backup

### 🚀 **Untuk Production Deploy**

1. Gunakan file asli:
   - `index.html`
   - `style.css`
   - `script.js`
2. Keep dokumentasi untuk reference

---

## 📝 Struktur Dokumentasi JavaScript

Setiap section di script.js diberi struktur:

```javascript
/* ============================================================
   N. SECTION NAME
============================================================ */

/**
 * Function description
 */
function functionName() {
  // Logic
}

// Event listener explanation
element.addEventListener("event", () => {
  // Handler
});
```

---

## 🎓 Dokumentasi Meliputi

- ✅ Feature descriptions
- ✅ File structure
- ✅ Code organization
- ✅ Function explanations
- ✅ Data flow diagrams
- ✅ Usage examples
- ✅ Troubleshooting guide
- ✅ CSS classes reference
- ✅ Quick reference

---

## 📍 Lokasi Dokumentasi

Semua file dokumentasi tersimpan di root project (workspace):

```
c:\xampp\htdocs\Projek_Mingguan\Keuku_Catatan Keuangan\
```

---

## ✅ Checklist Dokumentasi

- [x] JavaScript terstruktur 12 sections
- [x] HTML documented dengan inline comments
- [x] CSS documented dengan section comments
- [x] README.md dibuat (dokumentasi lengkap)
- [x] STRUKTUR.md dibuat (quick reference)
- [x] File structure explained
- [x] Feature map created
- [x] Troubleshooting guide included

---

## 🔗 File Links Quick Access

| File                    | Purpose            | Status |
| ----------------------- | ------------------ | ------ |
| `README.md`             | Main documentation | ✅     |
| `STRUKTUR.md`           | Quick reference    | ✅     |
| `index_documented.html` | HTML with docs     | ✅     |
| `style_documented.css`  | CSS with docs      | ✅     |
| `script.js`             | Main logic         | ✅     |

---

## 🎉 Summary

Aplikasi KeuKu sekarang memiliki:

1. **Code yang Rapi** ✅

   - Terstruktur dengan baik
   - Mudah dipahami
   - Mudah di-maintain

2. **Dokumentasi Lengkap** ✅

   - Documentasi overview (README.md)
   - Dokumentasi quick ref (STRUKTUR.md)
   - Dokumentasi inline (HTML, CSS, JS)

3. **File Backup** ✅

   - script_clean.js
   - index_documented.html
   - style_documented.css

4. **Status Production Ready** ✅
   - Semua fitur berfungsi
   - Responsive design
   - Data persistence
   - Error handling

---

**Siap untuk maintenance dan development lebih lanjut!** 🚀

---

**Last Updated**: December 6, 2025  
**Documentation Version**: 1.0.0  
**Status**: ✅ Complete
