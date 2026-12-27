<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/koneksi.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/helpers.php';

wajibAdmin();

$totalProduk   = (int) $pdo->query('SELECT COUNT(*) FROM produk')->fetchColumn();
$totalKategori = (int) $pdo->query('SELECT COUNT(*) FROM kategori')->fetchColumn();
$pesananBaru   = (int) $pdo->query("SELECT COUNT(*) FROM pesanan WHERE status = 'Menunggu'")->fetchColumn();
$totalOmzet    = (int) $pdo->query("SELECT COALESCE(SUM(total_harga), 0) FROM pesanan WHERE status != 'Dibatalkan'")->fetchColumn();

$stmtTerbaru = $pdo->query(
    'SELECT ps.*, pr.nama AS nama_produk
     FROM pesanan ps
     INNER JOIN produk pr ON ps.produk_id = pr.id
     ORDER BY ps.created_at DESC
     LIMIT 8'
);
$pesananTerbaru = $stmtTerbaru->fetchAll();
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dashboard Admin — Ocong Ku Store</title>
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="admin-header">
    <div>
      <p class="product-cat">Dashboard Admin</p>
      <strong>Ocong Ku Store</strong>
    </div>
    <div class="actions-inline">
      <a href="../index.php" class="btn btn-outline btn-sm">Lihat Katalog</a>
      <a href="../logout.php" class="btn btn-sm">Keluar</a>
    </div>
  </header>

  <nav class="admin-nav" aria-label="Menu Admin">
    <a href="index.php" class="active">Ringkasan</a>
    <a href="produk.php">Produk</a>
    <a href="kategori.php">Kategori</a>
    <a href="pesanan.php">Pesanan</a>
  </nav>

  <main class="admin-container">
    <section class="stats-grid">
      <div>
        <p class="stat-label">Total Produk</p>
        <p class="stat-value"><?= $totalProduk ?></p>
      </div>
      <div>
        <p class="stat-label">Total Kategori</p>
        <p class="stat-value"><?= $totalKategori ?></p>
      </div>
      <div>
        <p class="stat-label">Pesanan Menunggu</p>
        <p class="stat-value"><?= $pesananBaru ?></p>
      </div>
      <div>
        <p class="stat-label">Nilai Pesanan Aktif</p>
        <p class="stat-value"><?= e(formatRupiah($totalOmzet)) ?></p>
      </div>
    </section>

    <section style="margin-top: 32px;">
      <div class="catalog-toolbar" style="padding-top: 0; border-bottom: none;">
        <h1 class="catalog-heading">Pesanan Terbaru</h1>
        <a href="pesanan.php" class="btn btn-outline btn-sm">Kelola Semua Pesanan</a>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Pembeli</th>
              <th>Produk</th>
              <th>Qty</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <?php if (empty($pesananTerbaru)): ?>
              <tr><td colspan="6" class="empty-state">Belum ada pesanan masuk.</td></tr>
            <?php else: ?>
              <?php foreach ($pesananTerbaru as $ps): ?>
                <tr>
                  <td><?= e($ps['kode_pesanan']) ?></td>
                  <td><?= e($ps['nama_pembeli']) ?></td>
                  <td><?= e($ps['nama_produk']) ?> (<?= e($ps['ukuran']) ?>)</td>
                  <td><?= (int) $ps['jumlah'] ?></td>
                  <td><?= e(formatRupiah((int) $ps['total_harga'])) ?></td>
                  <td><?= e($ps['status']) ?></td>
                </tr>
              <?php endforeach; ?>
            <?php endif; ?>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</body>
</html>
