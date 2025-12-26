/**
 * KEUKU - SCRIPT JS (VERSI FINAL & BERSIH)
 */

// 1. FORMAT RUPIAH
function formatRupiah(angka, prefix) {
  let number_string = angka.replace(/[^,\d]/g, "").toString(),
    split = number_string.split(","),
    sisa = split[0].length % 3,
    rupiah = split[0].substr(0, sisa),
    ribuan = split[0].substr(sisa).match(/\d{3}/gi);

  if (ribuan) {
    separator = sisa ? "." : "";
    rupiah += separator + ribuan.join(".");
  }
  rupiah = split[1] != undefined ? rupiah + "," + split[1] : rupiah;
  return prefix == undefined ? rupiah : rupiah ? "Rp " + rupiah : "";
}

// 2. NAVIGASI SIDEBAR
document
  .querySelectorAll("#menuSidebar .nav-link[data-target]")
  .forEach((link) => {
    link.addEventListener("click", function () {
      document
        .querySelectorAll("#menuSidebar .nav-link")
        .forEach((l) => l.classList.remove("active"));
      this.classList.add("active");

      const targetId = this.dataset.target;
      document
        .querySelectorAll("main section")
        .forEach((sec) => sec.classList.add("d-none"));
      const targetSection = document.getElementById(targetId);
      if (targetSection) targetSection.classList.remove("d-none");

      if (window.innerWidth < 768) {
        document.querySelector(".sidebar").classList.remove("active");
      }
    });
  });

// 3. MOBILE TOGGLE
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");
if (menuToggle) {
  menuToggle.addEventListener("click", () =>
    sidebar.classList.toggle("active")
  );
}

// 4. PERINGATAN SALDO
document.addEventListener("DOMContentLoaded", () => {
  const saldoEl = document.querySelector("h4.text-primary");
  if (saldoEl) {
    const saldoText = saldoEl.innerText;
    const saldoAngka = parseInt(saldoText.replace(/[^0-9-]/g, ""));
    if (saldoAngka > 0 && saldoAngka < 50000) {
      new bootstrap.Modal(document.getElementById("modalLowBalance")).show();
    }
  }
});

// 5. EXPORT PDF (Pakai Modal Konfirmasi)
const exportPdfBtn = document.getElementById("exportPdfBtn");
if (exportPdfBtn) {
  exportPdfBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const modalDownload = new bootstrap.Modal(
      document.getElementById("modalDownload")
    );

    document.getElementById("confirmDownloadBtn").onclick = async function () {
      modalDownload.hide();
      const el = document.querySelector("main.content-area");
      document
        .querySelectorAll("main section")
        .forEach((sec) => sec.classList.add("d-none"));
      document.getElementById("view-riwayat").classList.remove("d-none");

      await new Promise((r) => setTimeout(r, 150));

      const { jsPDF } = window.jspdf;
      html2canvas(el, { scale: 1.5 }).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`keuku_laporan.pdf`);
        alert("Laporan PDF berhasil disimpan!");
      });
    };
    modalDownload.show();
  });
}

// 6. EXPORT EXCEL (Langsung Download + Notifikasi Alert)
const exportExcelBtn = document.getElementById("exportExcelBtn");
if (exportExcelBtn) {
  exportExcelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    // Tampilkan toast singkat sebagai notifikasi bahwa proses dimulai
    const toastEl = document.getElementById("excelToast");
    if (toastEl) {
      try {
        new bootstrap.Toast(toastEl, { delay: 900 }).show();
      } catch (err) {}
    }
    const modalExcel = new bootstrap.Modal(
      document.getElementById("modalExcelDownload")
    );

    document.getElementById("confirmExcelDownloadBtn").onclick = function () {
      modalExcel.hide();
      const table = document.getElementById("tableTransaksi");
      if (table) {
        const wb = XLSX.utils.table_to_book(table, { sheet: "Laporan" });
        XLSX.writeFile(wb, "KeuKu_Laporan.xlsx");
        alert("Laporan Excel berhasil diunduh! Cek folder download Anda.");
      } else {
        alert("Tabel tidak ditemukan!");
      }
    };

    modalExcel.show();
  });
}

// 7. HAPUS SEMUA (Tampilkan modal konfirmasi saat tombol Clear All diklik)
const clearAllBtn = document.getElementById("clearAllBtn");
if (clearAllBtn) {
  clearAllBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const modalDelete = new bootstrap.Modal(
      document.getElementById("modalDeleteAll")
    );
    modalDelete.show();
  });
}
