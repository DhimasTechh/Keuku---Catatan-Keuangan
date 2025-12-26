<?php
// ==========================================
// 1. KONEKSI DATABASE
// ==========================================
$koneksi = mysqli_connect("localhost", "root", "", "db_keuku");

if (!$koneksi) {
    die("Koneksi Gagal: " . mysqli_connect_error());
}

// ==========================================
// 1.5 LOGIKA HAPUS DATA (SATUAN)
// ==========================================
if (isset($_GET['aksi']) && $_GET['aksi'] == 'hapus') {
    $id_hapus = $_GET['id'];
    $query_hapus = "DELETE FROM riwayat WHERE idtrx = '$id_hapus'";
    
    if (mysqli_query($koneksi, $query_hapus)) {
        echo "<script>alert('Data berhasil dihapus!'); window.location.href='index.php';</script>";
    } else {
        echo "<script>alert('Gagal menghapus data!');</script>";
    }
}

// ==========================================
// 1.8 LOGIKA HAPUS SEMUA DATA (RESET)
// ==========================================
if (isset($_GET['aksi']) && $_GET['aksi'] == 'hapus_semua') {
    if (mysqli_query($koneksi, "TRUNCATE TABLE riwayat")) {
        echo "<script>alert('Semua data berhasil dihapus bersih!'); window.location.href='index.php';</script>";
    }
}

// ==========================================
// 2. LOGIKA SIMPAN DATA (INSERT)
// ==========================================
if (isset($_POST['btnSimpan'])) {
    $deskripsi = $_POST['deskripsi'];
    $nominal   = $_POST['nominal']; // Spasi sudah diperbaiki
    $jenis_raw = $_POST['jenis']; 
    $tanggal   = $_POST['tanggal'];

    $jenistrx = ($jenis_raw == 'income') ? 'Pemasukan' : 'Pengeluaran';

    $query_simpan = "INSERT INTO riwayat (descr, nominal, jenistrx, tgltrx) 
                     VALUES ('$deskripsi', '$nominal', '$jenistrx', '$tanggal')";
    
    if (mysqli_query($koneksi, $query_simpan)) {
        echo "<script>alert('Berhasil Disimpan!'); window.location.href='index.php';</script>";
    }
}

// ==========================================
// 3. LOGIKA HITUNG SALDO
// ==========================================
$q_masuk = mysqli_query($koneksi, "SELECT SUM(nominal) AS total_masuk FROM riwayat WHERE jenistrx = 'Pemasukan'");
$d_masuk = mysqli_fetch_assoc($q_masuk);
$totalMasuk = $d_masuk['total_masuk']; 

$q_keluar = mysqli_query($koneksi, "SELECT SUM(nominal) AS total_keluar FROM riwayat WHERE jenistrx = 'Pengeluaran'");
$d_keluar = mysqli_fetch_assoc($q_keluar);
$totalKeluar = $d_keluar['total_keluar']; 

$saldoAkhir = $totalMasuk - $totalKeluar;

// ==========================================
// 4. AMBIL DATA TABEL
// ==========================================
$sql = "SELECT * FROM riwayat ORDER BY tgltrx DESC";
$result = mysqli_query($koneksi, $sql);

// ==========================================
// 5. DATA GRAFIK
// ==========================================
$query_grafik = mysqli_query($koneksi, "SELECT tgltrx, jenistrx, nominal FROM riwayat ORDER BY tgltrx ASC");

$list_tanggal = [];
$list_saldo   = [];
$saldo_sementara = 0;

while ($g = mysqli_fetch_assoc($query_grafik)) {
    if ($g['jenistrx'] == 'Pemasukan') {
        $saldo_sementara += $g['nominal'];
    } else {
        $saldo_sementara -= $g['nominal'];
    }
    $list_tanggal[] = $g['tgltrx'];
    $list_saldo[]   = $saldo_sementara;
}

$json_tanggal = json_encode($list_tanggal);
$json_saldo   = json_encode($list_saldo);
?>

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>KeuKu — Catatan Keuangan</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet" />
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.3.0/dist/chart.umd.min.js"></script>
    <script src="https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <link rel="stylesheet" href="style.css" />
</head>

<body class="bg-light">

    <div class="mobile-topbar">
        <button id="menuToggle" class="hamburger">☰</button>
        <h4 class="mobile-title">Keuku</h4>
    </div>

    <aside class="sidebar bg-dark text-white p-4">
        <div class="mb-4 px-2">
            <h4 class="mb-1 fw-bold fs-1 text-danger">KeuKu</h4>
            <div class="text-white">Catatan Keuangan</div>
        </div>
        <nav class="nav flex-column px-1" id="menuSidebar">
            <a class="nav-link active d-flex align-items-center gap-2" data-target="view-input"><i class="bi bi-pencil-square"></i> Input</a>
            <a class="nav-link d-flex align-items-center gap-2" data-target="view-riwayat"><i class="bi bi-clock-history"></i> Riwayat</a>
            <a class="nav-link d-flex align-items-center gap-2" data-target="view-grafik"><i class="bi bi-graph-up-arrow"></i> Grafik</a>
            <hr class="text-secondary" />
            <a class="nav-link d-flex align-items-center gap-2" id="exportPdfBtn"><i class="bi bi-file-earmark-pdf"></i> Export PDF</a>
            <a class="nav-link d-flex align-items-center gap-2" id="exportExcelBtn"><i class="bi bi-file-earmark-excel"></i> Export Excel</a>
            <div class="mt-3">
                <button class="btn btn-sm btn-outline-light w-100" id="clearAllBtn"><i class="bi bi-trash"></i> Hapus Semua</button>
            </div>
        </nav>
    </aside>

    <div class="modal fade" id="modalDownload" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Konfirmasi Download</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <p id="downloadMessage">Apakah Anda yakin ingin mendownload file PDF?</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                    <button type="button" class="btn btn-primary" id="confirmDownloadBtn">Download</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Konfirmasi Export Excel -->
    <div class="modal fade" id="modalExcelDownload" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Konfirmasi Download</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <p id="excelDownloadMessage">Apakah Anda yakin ingin mendownload file Excel?</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                    <button type="button" class="btn btn-primary" id="confirmExcelDownloadBtn">Download</button>
                </div>
            </div>
        </div>
    </div>

    <main class="content-area">
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="h4 ms-1 fw-bold shadow">Dashboard</h2>
        </div>

        <section id="view-input">
            <div class="card mb-4 shadow">
                <div class="card-header bg-secondary text-white">Input Transaksi</div>
                <div class="card-body">
                    <form id="formTransaksi" class="row g-3" method="POST">
                        <div class="col-md-6">
                            <label class="form-label">Deskripsi</label>
                            <input type="text" id="desc" name="deskripsi" class="form-control" placeholder="Contoh: Gaji, Makan" required />
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Nominal</label>
                            <input type="number" id="amount" name="nominal" class="form-control" placeholder="50000" required min="0" />
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Jenis</label>
                            <select id="type" name="jenis" class="form-select" required>
                                <option value="income">Pemasukan</option>
                                <option value="expense">Pengeluaran</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">Tanggal</label>
                            <input type="date" id="date" name="tanggal" class="form-control" required />
                        </div>
                        <div class="col-md-8 d-flex align-items-end">
                            <button class="btn btn-success me-2" type="submit" name="btnSimpan"><i class="bi bi-plus-circle"></i> Tambah</button>
                            <button class="btn btn-outline-secondary" type="button" id="resetFormBtn">Reset</button>
                        </div>
                    </form>
                </div>
            </div>

            <div class="row mb-4">
                <div class="col-md-4 mb-2">
                    <div class="card text-center shadow-sm">
                        <div class="card-body">
                            <div class="small-muted">Pemasukan</div>
                            <h4 class="text-success fw-bold" id="sumIncome">Rp <?= number_format($totalMasuk, 0, ',', '.') ?></h4>
                        </div>
                    </div>
                </div>
                <div class="col-md-4 mb-2">
                    <div class="card text-center shadow-sm">
                        <div class="card-body">
                            <div class="small-muted">Pengeluaran</div>
                            <h4 class="text-danger fw-bold" id="sumExpense">Rp <?= number_format($totalKeluar, 0, ',', '.') ?></h4>
                        </div>
                    </div>
                </div>
                <div class="col-md-4 mb-2">
                    <div class="card text-center shadow-sm">
                        <div class="card-body">
                            <div class="small-muted">Saldo</div>
                            <h4 class="text-primary fw-bold" id="sumBalance">Rp <?= number_format($saldoAkhir, 0, ',', '.') ?></h4>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <div class="modal fade" id="modalLowBalance" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-danger text-white">
                        <h5 class="modal-title"><i class="bi bi-exclamation-circle"></i> Peringatan Saldo</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body text-center">
                        <i class="bi bi-exclamation-triangle-fill" style="font-size: 3rem; color: #dc3545"></i>
                        <p class="mt-3 mb-0"><strong>Saldo Anda di bawah Rp 50.000!</strong></p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-danger" data-bs-dismiss="modal">Mengerti</button>
                    </div>
                </div>
            </div>
        </div>

        <div class="modal fade" id="modalDeleteAll" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-danger text-white">
                        <h5 class="modal-title"><i class="bi bi-exclamation-circle"></i> Konfirmasi Hapus Semua</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body text-center">
                        <i class="bi bi-trash-fill" style="font-size: 3rem; color: #dc3545"></i>
                        <p class="mt-3 mb-0"><strong>Hapus Semua Data Transaksi?</strong></p>
                        <p class="text-muted small">Tindakan ini akan menghapus seluruh riwayat transaksi secara permanen.</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                        <a href="index.php?aksi=hapus_semua" class="btn btn-danger"><i class="bi bi-trash"></i> Hapus Semua (Yakin!)</a>
                    </div>
                </div>
            </div>
        </div>

        <section id="view-riwayat" class="d-none">
            <div class="card mb-4 shadow-sm">
                <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                    <span>Riwayat Transaksi</span>
                    <div>
                        <button class="btn btn-sm btn-outline-primary me-2" id="downloadCsvBtn"><i class="bi bi-download"></i> CSV</button>
                        <button class="btn btn-sm btn-outline-danger" id="deleteSelectedBtn"><i class="bi bi-trash"></i> Hapus Terpilih</button>
                    </div>
                </div>
                <div class="card-body p-0">
                    <div class="table-responsive">
                        <table class="table table-striped table-hover mb-0 align-middle" id="tableTransaksi">
                            <thead class="table-light">
                                <tr>
                                    <th style="width: 40px"><input type="checkbox" id="checkAll" /></th>
                                    <th>No</th>
                                    <th>Deskripsi</th>
                                    <th>Nominal</th>
                                    <th>Jenis</th>
                                    <th>Tanggal</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody id="tbodyTransaksi">
                                <?php
                                if (mysqli_num_rows($result) > 0) {
                                    $no = 1;
                                    while($row = mysqli_fetch_assoc($result)) {
                                        $rupiah = "Rp " . number_format($row['nominal'], 0, ',', '.');
                                        $warnaClass = ($row['jenistrx'] == 'Pemasukan') ? 'masuk' : 'keluar';

                                        echo "<tr>";
                                        echo "<td><input type='checkbox' class='rowCheck' value='" . $row['idtrx'] . "'></td>";
                                        echo "<td>" . $no++ . "</td>";
                                        echo "<td>" . $row['descr'] . "</td>";
                                        echo "<td>" . $rupiah . "</td>";
                                        echo "<td class='" . $warnaClass . "'>" . $row['jenistrx'] . "</td>";
                                        echo "<td>" . $row['tgltrx'] . "</td>";
                                        echo "<td>
                                                <a href='index.php?aksi=hapus&id=" . $row['idtrx'] . "' 
                                                   class='btn btn-sm btn-danger' 
                                                   onclick='return confirm(\"Yakin hapus data ini?\")'>
                                                   Hapus
                                                </a>
                                              </td>";
                                        echo "</tr>";
                                    }
                                } else {
                                    echo "<tr><td colspan='7' class='text-center'>Belum ada data transaksi</td></tr>";
                                }
                                ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <section id="view-grafik" class="d-none">
            <div class="row">
                <div class="col-lg-6 mb-4">
                    <div class="card shadow-sm h-100">
                        <div class="card-header">Perbandingan Pemasukan vs Pengeluaran</div>
                        <div class="card-body"><canvas id="chartDoughnut"></canvas></div>
                    </div>
                </div>
                <div class="col-lg-6 mb-4">
                    <div class="card shadow-sm h-100">
                        <div class="card-header">Saldo Kumulatif per Tanggal</div>
                        <div class="card-body"><canvas id="chartLine"></canvas></div>
                    </div>
                </div>
            </div>
        </section>
        
        <div class="modal fade" id="modalEdit" tabindex="-1"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><h5 class="modal-title">Edit</h5></div><div class="modal-body"><p>Fitur Edit belum aktif.</p></div></div></div></div>

    </main>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="script.js"></script>
        <!-- Toast: Notifikasi Sederhana -->
        <div class="position-fixed bottom-0 end-0 p-3" style="z-index: 1080">
            <div id="excelToast" class="toast align-items-center text-white bg-success border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">Menyiapkan file Excel...</div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        </div>
    <script>
      // CHART DONAT
      const ctxDonat = document.getElementById('chartDoughnut');
      if (ctxDonat) {
        new Chart(ctxDonat, {
          type: 'doughnut',
          data: {
            labels: ['Pemasukan', 'Pengeluaran'],
            datasets: [{
              data: [<?= $totalMasuk ?? 0 ?>, <?= $totalKeluar ?? 0 ?>],
              backgroundColor: ['#198754', '#dc3545'],
              hoverOffset: 4
            }]
          },
          options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
        });
      }

      // CHART GARIS
      const ctxLine = document.getElementById('chartLine');
      if (ctxLine) {
        new Chart(ctxLine, {
          type: 'line', 
          data: {
            labels: <?= $json_tanggal ?? '[]' ?>, 
            datasets: [{
              label: 'Saldo Kumulatif',
              data: <?= $json_saldo ?? '[]' ?>,
              borderColor: '#0d6efd',
              backgroundColor: 'rgba(13, 110, 253, 0.1)',
              fill: true,
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
          }
        });
      }
    </script>
</body>
</html>