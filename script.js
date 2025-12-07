/**
 * ============================================================
 * KEUKU - APLIKASI PENCATAT KEUANGAN
 * ============================================================
 * Script untuk mengelola transaksi keuangan dengan localStorage
 * Fitur: Input, Edit, Hapus, Export (PDF/Excel), Grafik, Peringatan Saldo
 */

/* ============================================================
   1. STORAGE & GLOBAL STATE
============================================================ */

const STORAGE_KEY = "keuku_transactions_v1";
let transactions = [];

// Chart instances
let doughnutChart = null;
let lineChart = null;

// Modal & warning state
let modalLowBalance = null;
let hasShownLowBalanceWarning = false;

/* ============================================================
   2. UTILITY FUNCTIONS
============================================================ */

/**
 * Format number ke format Rupiah
 */
function formatRupiah(num) {
  if (!num && num !== 0) return "Rp 0";
  return "Rp " + Number(num).toLocaleString("id-ID");
}

/**
 * Escape HTML characters untuk mencegah XSS
 */
function escapeHtml(text) {
  if (!text && text !== 0) return "";
  return text.toString().replace(/[&<>"']/g, (m) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[m];
  });
}

/**
 * Load data dari localStorage
 */
function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return (transactions = []);
  try {
    transactions = JSON.parse(raw) || [];
  } catch {
    transactions = [];
  }
}

/**
 * Save data ke localStorage
 */
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

/* ============================================================
   3. RENDER FUNCTIONS
============================================================ */

/**
 * Render summary: Pemasukan, Pengeluaran, Saldo
 * Menampilkan modal peringatan jika saldo di bawah 50k
 */
function renderSummary() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  const balance = income - expense;

  document.getElementById("sumIncome").textContent = formatRupiah(income);
  document.getElementById("sumExpense").textContent = formatRupiah(expense);
  document.getElementById("sumBalance").textContent = formatRupiah(balance);

  // Tampilkan peringatan modal jika saldo rendah (0-50000)
  if (balance > 0 && balance < 50000) {
    if (!hasShownLowBalanceWarning) {
      hasShownLowBalanceWarning = true;
      if (!modalLowBalance) {
        modalLowBalance = new bootstrap.Modal(
          document.getElementById("modalLowBalance")
        );
      }
      modalLowBalance.show();
    }
  } else {
    hasShownLowBalanceWarning = false;
  }
}

/**
 * Render tabel transaksi
 * Membuat baris tabel dari data transactions
 */
function renderTable() {
  const tbody = document.getElementById("tbodyTransaksi");
  tbody.innerHTML = "";

  transactions
    .slice()
    .reverse()
    .forEach((t, idx) => {
      const realIndex = transactions.length - 1 - idx;
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td><input type="checkbox" class="rowCheck" data-index="${realIndex}"></td>
        <td>${idx + 1}</td>
        <td>${escapeHtml(t.desc)}</td>
        <td>${formatRupiah(Number(t.amount))}</td>
        <td>${
          t.type === "income"
            ? '<span class="badge bg-success">Pemasukan</span>'
            : '<span class="badge bg-danger">Pengeluaran</span>'
        }</td>
        <td>${t.date}</td>
        <td>
          <button class="btn btn-sm btn-warning me-1 btn-edit" data-index="${realIndex}">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-danger btn-delete" data-index="${realIndex}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      `;

      tbody.appendChild(tr);
    });

  // Attach delete button listeners
  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.index);
      if (confirm("Hapus transaksi ini?")) {
        transactions.splice(i, 1);
        saveData();
        refreshAll();
      }
    });
  });

  // Attach edit button listeners
  document.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", () => {
      openEditModal(Number(btn.dataset.index));
    });
  });
}

/**
 * Render chart: Doughnut (Pemasukan vs Pengeluaran) & Line (Saldo Kumulatif)
 */
function renderCharts() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  // DOUGHNUT CHART - Perbandingan Pemasukan vs Pengeluaran
  const dCtx = document.getElementById("chartDoughnut").getContext("2d");
  if (doughnutChart) doughnutChart.destroy();
  doughnutChart = new Chart(dCtx, {
    type: "doughnut",
    data: {
      labels: ["Pemasukan", "Pengeluaran"],
      datasets: [
        {
          data: [income, expense],
          backgroundColor: ["#198754", "#dc3545"],
        },
      ],
    },
    options: { plugins: { legend: { position: "bottom" } } },
  });

  // LINE CHART - Saldo Kumulatif dari waktu ke waktu
  const sorted = transactions
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const dates = [];
  const balances = [];
  let cumul = 0;

  sorted.forEach((t) => {
    cumul += t.type === "income" ? Number(t.amount) : -Number(t.amount);
    dates.push(t.date);
    balances.push(cumul);
  });

  const lCtx = document.getElementById("chartLine").getContext("2d");
  if (lineChart) lineChart.destroy();
  lineChart = new Chart(lCtx, {
    type: "line",
    data: {
      labels: dates.length ? dates : ["-"],
      datasets: [
        {
          label: "Saldo Kumulatif",
          data: balances.length ? balances : [0],
          fill: true,
          tension: 0.3,
          borderColor: "#0d6efd",
          backgroundColor: "rgba(13,110,253,0.12)",
          pointRadius: 3,
        },
      ],
    },
    options: {
      scales: { y: { beginAtZero: true } },
      plugins: { legend: { display: false } },
    },
  });
}

/**
 * Refresh semua tampilan: Summary, Tabel, Grafik
 * Dipanggil setiap kali ada perubahan data
 */
function refreshAll() {
  renderSummary();
  renderTable();
  renderCharts();
}

/* ============================================================
   4. TRANSAKSI OPERATIONS
============================================================ */

/**
 * Tambah transaksi baru
 */
function addTransaction(tx) {
  transactions.push(tx);
  saveData();
  refreshAll();
}

/**
 * Buka modal untuk edit transaksi
 */
function openEditModal(index) {
  const t = transactions[index];
  if (!t) return;

  document.getElementById("editIndex").value = index;
  document.getElementById("editDesc").value = t.desc;
  document.getElementById("editAmount").value = t.amount;
  document.getElementById("editType").value = t.type;
  document.getElementById("editDate").value = t.date;

  bsModal.show();
}

/* ============================================================
   5. FORM INPUT - TAMBAH TRANSAKSI
============================================================ */

document.getElementById("formTransaksi").addEventListener("submit", (e) => {
  e.preventDefault();

  const desc = document.getElementById("desc").value.trim();
  const amount = Number(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const date = document.getElementById("date").value;

  if (!desc || !amount || !date) {
    alert("Lengkapi semua field sebelum menambahkan.");
    return;
  }

  addTransaction({ desc, amount, type, date });
  e.target.reset();
  document.getElementById("date").value = new Date().toISOString().slice(0, 10);
});

// Reset button
document.getElementById("resetFormBtn").addEventListener("click", () => {
  document.getElementById("formTransaksi").reset();
  document.getElementById("date").value = new Date().toISOString().slice(0, 10);
});

/* ============================================================
   6. MODAL EDIT
============================================================ */

const modalEditEl = document.getElementById("modalEdit");
const bsModal = new bootstrap.Modal(modalEditEl);

document.getElementById("formEdit").addEventListener("submit", (e) => {
  e.preventDefault();

  const i = Number(document.getElementById("editIndex").value);

  transactions[i] = {
    desc: document.getElementById("editDesc").value.trim(),
    amount: Number(document.getElementById("editAmount").value),
    type: document.getElementById("editType").value,
    date: document.getElementById("editDate").value,
  };

  saveData();
  bsModal.hide();
  refreshAll();
});

/* ============================================================
   7. NAVIGASI SIDEBAR & SECTION SWITCHING
============================================================ */

document.querySelectorAll("#menuSidebar .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    // Remove active dari semua link
    document
      .querySelectorAll("#menuSidebar .nav-link")
      .forEach((l) => l.classList.remove("active"));

    // Set active untuk link yang diklik
    link.classList.add("active");

    // Sembunyikan semua section
    const target = link.dataset.target;
    document
      .querySelectorAll("main section")
      .forEach((sec) => sec.classList.add("d-none"));

    // Tampilkan section yang ditargetkan
    document.getElementById(target).classList.remove("d-none");

    // Refresh chart jika menuju view-grafik
    if (target === "view-grafik") renderCharts();
  });
});

/* ============================================================
   8. EXPORT FUNCTIONS
============================================================ */

/**
 * Export ke Excel menggunakan SheetJS
 */
function exportToExcel() {
  if (!transactions.length) return alert("Belum ada data untuk diexport.");

  const wsData = transactions.map((t, idx) => ({
    No: idx + 1,
    Deskripsi: t.desc,
    Nominal: t.amount,
    Jenis: t.type === "income" ? "Pemasukan" : "Pengeluaran",
    Tanggal: t.date,
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(wsData);
  XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
  XLSX.writeFile(
    wb,
    `keuku_transaksi_${new Date().toISOString().slice(0, 10)}.xlsx`
  );
}

/**
 * Export ke PDF menggunakan html2canvas & jsPDF
 */
async function exportToPDF() {
  const el = document.querySelector("main.content-area");
  const currentActive = document.querySelector("#menuSidebar .nav-link.active")
    .dataset.target;

  document
    .querySelectorAll("main section")
    .forEach((sec) => sec.classList.add("d-none"));

  document.getElementById("view-riwayat").classList.remove("d-none");

  await new Promise((r) => setTimeout(r, 150));

  html2canvas(el, { scale: 1.5 })
    .then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const { jsPDF } = window.jspdf;

      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      pdf.save(`keuku_transaksi_${new Date().toISOString().slice(0, 10)}.pdf`);

      document
        .querySelectorAll("main section")
        .forEach((sec) => sec.classList.add("d-none"));

      document.getElementById(currentActive).classList.remove("d-none");
    })
    .catch((err) => {
      alert("Gagal membuat PDF: " + err.message);

      document
        .querySelectorAll("main section")
        .forEach((sec) => sec.classList.add("d-none"));

      document.getElementById(currentActive).classList.remove("d-none");
    });
}

/**
 * Export ke CSV
 */
document.getElementById("downloadCsvBtn").addEventListener("click", () => {
  if (!transactions.length) return alert("Belum ada data untuk diunduh.");

  const rows = [["No", "Deskripsi", "Nominal", "Jenis", "Tanggal"]];
  transactions.forEach((t, i) => {
    rows.push([
      i + 1,
      t.desc,
      t.amount,
      t.type === "income" ? "Pemasukan" : "Pengeluaran",
      t.date,
    ]);
  });

  const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `keuku_transaksi_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();

  URL.revokeObjectURL(url);
});

/* ============================================================
   9. BULK OPERATIONS - CHECKBOX & DELETE
============================================================ */

// Select/Deselect all
document.getElementById("checkAll").addEventListener("change", (e) => {
  const checked = e.target.checked;
  document
    .querySelectorAll(".rowCheck")
    .forEach((ch) => (ch.checked = checked));
});

// Sync checkbox count dengan "select all"
document.getElementById("tbodyTransaksi").addEventListener("change", (e) => {
  if (!e.target.classList.contains("rowCheck")) return;

  const all = document.querySelectorAll(".rowCheck").length;
  const checked = document.querySelectorAll(".rowCheck:checked").length;

  document.getElementById("checkAll").checked = all === checked && all > 0;
});

// Hapus transaksi yang dipilih
document.getElementById("deleteSelectedBtn").addEventListener("click", () => {
  const checked = [...document.querySelectorAll(".rowCheck")]
    .filter((c) => c.checked)
    .map((c) => Number(c.dataset.index));

  if (!checked.length) return alert("Pilih transaksi dulu.");

  if (!confirm(`Hapus ${checked.length} transaksi terpilih?`)) return;

  checked.sort((a, b) => b - a).forEach((i) => transactions.splice(i, 1));

  saveData();
  refreshAll();
});

// Hapus semua data dengan modal konfirmasi
const modalDeleteAll = new bootstrap.Modal(
  document.getElementById("modalDeleteAll")
);

document.getElementById("clearAllBtn").addEventListener("click", () => {
  modalDeleteAll.show();
});

document.getElementById("confirmDeleteAllBtn").addEventListener("click", () => {
  transactions = [];
  saveData();
  refreshAll();
  modalDeleteAll.hide();
});

/* ============================================================
   10. MOBILE SIDEBAR TOGGLE
============================================================ */

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("active");
  });
}

// Tutup sidebar saat klik menu item di mobile
document.querySelectorAll("#menuSidebar .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth < 768) {
      sidebar.classList.remove("active");
    }
  });
});

// Tutup sidebar saat resize ke desktop
window.addEventListener("resize", () => {
  if (window.innerWidth >= 768) {
    sidebar.classList.remove("active");
  }
});

/* ============================================================
   11. EXPORT CONFIRMATION MODAL
============================================================ */

let downloadType = "";
let modalDownload = null;

// PDF Export Button
const exportPdfBtn = document.getElementById("exportPdfBtn");
if (exportPdfBtn) {
  exportPdfBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (!transactions.length) return alert("Belum ada data untuk diexport.");

    downloadType = "pdf";
    document.getElementById("downloadMessage").textContent =
      "Apakah Anda yakin ingin mendownload file PDF?";

    if (!modalDownload) {
      modalDownload = new bootstrap.Modal(
        document.getElementById("modalDownload")
      );
    }

    modalDownload.show();
  });
}

// Excel Export Button
const exportExcelBtn = document.getElementById("exportExcelBtn");
if (exportExcelBtn) {
  exportExcelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (!transactions.length) return alert("Belum ada data untuk diexport.");

    downloadType = "excel";
    document.getElementById("downloadMessage").textContent =
      "Apakah Anda yakin ingin mendownload file Excel?";

    if (!modalDownload) {
      modalDownload = new bootstrap.Modal(
        document.getElementById("modalDownload")
      );
    }

    modalDownload.show();
  });
}

// Confirm Download Button
const confirmDownloadBtn = document.getElementById("confirmDownloadBtn");
if (confirmDownloadBtn) {
  confirmDownloadBtn.addEventListener("click", () => {
    if (downloadType === "pdf") exportToPDF();
    if (downloadType === "excel") exportToExcel();
    if (modalDownload) modalDownload.hide();
  });
}

/* ============================================================
   12. PAGE LOAD INITIALIZATION
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  loadData();
  document.getElementById("date").value = new Date().toISOString().slice(0, 10);
  refreshAll();
});
