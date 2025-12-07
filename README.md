# KeuKu - Aplikasi Pencatat Keuangan

## 📋 Deskripsi

**KeuKu** adalah aplikasi web responsif untuk mencatat dan mengelola transaksi keuangan pribadi dengan fitur dashboard interaktif, grafik visual, dan export data ke berbagai format.

## ✨ Fitur Utama

### 1. **Input Transaksi**

- Tambah transaksi dengan deskripsi, nominal, jenis (pemasukan/pengeluaran), dan tanggal
- Form validation untuk memastikan data lengkap
- Reset form dengan satu klik

### 2. **Ringkasan Saldo**

- Menampilkan total pemasukan, pengeluaran, dan saldo real-time
- **Peringatan otomatis** jika saldo di bawah Rp 50.000 (popup modal)

### 3. **Riwayat Transaksi**

- Tabel transaksi dengan sorting terbaru di atas
- Fitur checkbox untuk seleksi massal
- Tombol edit dan hapus per transaksi
- Hapus transaksi terpilih atau semua data

### 4. **Grafik & Analisis**

- **Doughnut Chart**: Perbandingan pemasukan vs pengeluaran
- **Line Chart**: Saldo kumulatif per tanggal (trend analisis)
- Charts di-render otomatis saat masuk ke tab Grafik

### 5. **Export Data**

- **PDF**: Export snapshot laporan transaksi
- **Excel**: Export ke format .xlsx dengan formatting
- **CSV**: Export dalam format plain text CSV
- Modal konfirmasi sebelum download

### 6. **Responsive Design**

- **Desktop**: Layout sidebar + content area
- **Tablet/Mobile**: Sidebar tersembunyi, hamburger menu toggle
- Navbar mobile dengan judul aplikasi

### 7. **Data Persistence**

- Data tersimpan di browser **localStorage** (tidak perlu backend)
- Data otomatis load saat membuka aplikasi

---

## 🗂️ Struktur File

```
project/
├── index.html          # Template HTML utama
├── style.css           # Styling & responsive design
├── script.js           # Logic & functionality
└── README.md           # File dokumentasi ini
```

---

## 📁 Penjelasan File

### **index.html**

Struktur HTML dengan bagian-bagian:

| Bagian            | Deskripsi                                                                           |
| ----------------- | ----------------------------------------------------------------------------------- |
| **Head**          | Meta, CSS, dan library eksternal (Bootstrap, Chart.js, SheetJS, html2canvas, jsPDF) |
| **Mobile Topbar** | Hamburger menu dan judul untuk mobile                                               |
| **Sidebar**       | Menu navigasi (Input, Riwayat, Grafik, Export, Clear All)                           |
| **Main Content**  | Area utama dengan 3 section (view-input, view-riwayat, view-grafik)                 |
| **Modals**        | Modal untuk edit, konfirmasi download, warning saldo                                |
| **Scripts**       | Bootstrap JS bundle dan script.js                                                   |

**ID Penting:**

- `#menuSidebar` - Menu navigasi
- `#formTransaksi` - Form input transaksi
- `#tbodyTransaksi` - Tabel transaksi
- `#modalLowBalance` - Modal peringatan saldo
- `#modalDownload` - Modal konfirmasi export

### **style.css**

Styling dengan struktur:

| Bagian                | Deskripsi                                            |
| --------------------- | ---------------------------------------------------- |
| **Body**              | Font dan overflow-x hidden                           |
| **Sidebar**           | Fixed position, dark background, 220px width         |
| **Content Area**      | Margin-left 220px untuk desktop                      |
| **Mobile Responsive** | @media < 768px: sidebar absolute, content full width |
| **Mobile Topbar**     | Header tetap di atas untuk mobile                    |
| **Utilities**         | Helper classes (.pointer, .small-muted)              |

**Key Classes:**

- `.sidebar` - Sidebar navigasi
- `.content-area` - Area konten utama
- `.mobile-topbar` - Header mobile
- `.hamburger` - Tombol menu mobile

### **script.js**

Logic aplikasi dengan 12 section terorganisir:

| #   | Section                   | Fungsi                                               |
| --- | ------------------------- | ---------------------------------------------------- |
| 1   | Storage & Global State    | Deklarasi variabel global                            |
| 2   | Utility Functions         | formatRupiah, escapeHtml, loadData, saveData         |
| 3   | Render Functions          | renderSummary, renderTable, renderCharts, refreshAll |
| 4   | Transaksi Operations      | addTransaction, openEditModal                        |
| 5   | Form Input                | Event listener form submit & reset                   |
| 6   | Modal Edit                | Edit transaksi dengan modal                          |
| 7   | Navigasi Sidebar          | Switching antar section                              |
| 8   | Export Functions          | exportToExcel, exportToPDF, downloadCSV              |
| 9   | Bulk Operations           | Checkbox, delete selected, clear all                 |
| 10  | Mobile Sidebar Toggle     | Toggle sidebar di mobile                             |
| 11  | Export Confirmation Modal | Modal konfirmasi sebelum download                    |
| 12  | Page Load Initialization  | DOMContentLoaded event                               |

---

## 🔄 Alur Data

```
User Input Form
    ↓
addTransaction() → transactions array
    ↓
saveData() → localStorage
    ↓
refreshAll()
    ├── renderSummary() → Update saldo card + warning modal
    ├── renderTable() → Update tabel transaksi
    └── renderCharts() → Update doughnut & line chart
    ↓
UI Updated
```

---

## 🎯 Cara Kerja Fitur

### **1. Tambah Transaksi**

```
Form Submit
→ Validasi field (desc, amount, date)
→ addTransaction()
→ Push ke transactions array
→ saveData() ke localStorage
→ refreshAll() update UI
```

### **2. Warning Saldo Rendah**

```
renderSummary()
→ Hitung balance = income - expense
→ Cek: balance > 0 AND balance < 50000?
→ Ya: Tampilkan modal (hanya 1x sampai saldo naik)
→ Tidak: Reset flag
```

### **3. Export PDF**

```
Click Export PDF
→ Modal konfirmasi
→ Click Download
→ html2canvas() tangkap konten
→ jsPDF() convert ke PDF
→ Simpan file
```

### **4. Mobile Sidebar**

```
Hamburger Click
→ sidebar.classList.toggle("active")
→ Sidebar bergeser dari left: -250px → left: 0
→ Click menu item
→ Sidebar otomatis close (jika width < 768px)
```

---

## 🔐 Data Structure

### **Transaction Object**

```javascript
{
  desc: "Gaji Bulanan",        // Deskripsi
  amount: 5000000,             // Nominal dalam Rupiah
  type: "income",              // "income" atau "expense"
  date: "2024-12-06"          // Format YYYY-MM-DD
}
```

### **localStorage**

```javascript
localStorage.keuku_transactions_v1 = JSON.stringify([
  { desc: "...", amount: ..., type: "...", date: "..." },
  { desc: "...", amount: ..., type: "...", date: "..." },
  // ... dst
])
```

---

## 🎨 Styling Details

### **Color Scheme**

| Element     | Color | Hex          |
| ----------- | ----- | ------------ |
| Sidebar     | Dark  | #212529      |
| Link Active | Light | Opacity 0.06 |
| Pemasukan   | Green | #198754      |
| Pengeluaran | Red   | #dc3545      |
| Saldo       | Blue  | #0d6efd      |
| Warning     | Red   | #dc3545      |

### **Responsive Breakpoints**

- **Desktop** (≥768px): Sidebar 220px + Content area margin-left
- **Tablet/Mobile** (<768px): Sidebar absolute, hamburger menu, full-width content

---

## 📱 Mobile Features

1. **Hamburger Menu**: Toggle sidebar with animation
2. **Mobile Topbar**: Fixed header dengan title dan menu button
3. **Full-width Content**: Content area 100% width saat sidebar tersembunyi
4. **Touch-friendly**: Buttons dan inputs larger untuk mobile

---

## 📊 Library & Dependencies

| Library         | Versi  | Fungsi           |
| --------------- | ------ | ---------------- |
| Bootstrap       | 5.3.2  | CSS Framework    |
| Bootstrap Icons | 1.11.1 | Icon set         |
| Chart.js        | 4.3.0  | Rendering charts |
| SheetJS (xlsx)  | latest | Excel export     |
| html2canvas     | 1.4.1  | Canvas dari HTML |
| jsPDF           | 2.5.1  | Generate PDF     |

---

## 🚀 Cara Menggunakan

### **1. Setup**

- Buka `index.html` di browser
- Data otomatis load dari localStorage (jika ada)

### **2. Tambah Transaksi**

1. Isi form: Deskripsi, Nominal, Jenis, Tanggal
2. Klik "Tambah"
3. Data muncul di Riwayat (otomatis)

### **3. Lihat Riwayat**

1. Klik menu "Riwayat"
2. Lihat tabel transaksi (terbaru di atas)
3. Pilih checkbox untuk seleksi, lalu hapus

### **4. Analisis Grafik**

1. Klik menu "Grafik"
2. Lihat doughnut chart (perbandingan) dan line chart (trend)

### **5. Export Data**

1. Klik "Export PDF" atau "Export Excel"
2. Pilih "Download" di modal konfirmasi
3. File otomatis terdownload

### **6. Edit Transaksi**

1. Klik tombol edit (pensil) di tabel
2. Ubah data di modal
3. Klik "Simpan"

---

## ⚙️ Troubleshooting

| Masalah              | Solusi                               |
| -------------------- | ------------------------------------ |
| Data tidak tersimpan | Clear localStorage & reload          |
| Sidebar tidak buka   | Check console untuk error JavaScript |
| Chart tidak muncul   | Pastikan ada data transaksi          |
| Export tidak bekerja | Download plugin browser PDF viewer   |

---

## 📝 Notes

- **localStorage limit**: ~5-10MB per domain
- **Data hanya di browser**: Jangan clear cache/history
- **Responsive tested**: Chrome, Firefox, Safari, Mobile browsers
- **Compatible**: IE 11+ (dengan polyfills)

---

## 🎓 Learning Points

Aplikasi ini menggunakan:

- **Vanilla JavaScript** (ES6+)
- **Bootstrap 5** untuk UI
- **localStorage API** untuk persistence
- **Chart.js** untuk data visualization
- **Responsive Design** dengan media queries
- **Event delegation** untuk dynamic elements
- **Module-like structure** dengan function organization

---

**Last Updated**: December 6, 2025  
**Version**: 1.0.0  
**License**: Open Source
