<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/koneksi.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/helpers.php';

wajibAdmin();

$daftarStatus = ['Menunggu', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifikasiCsrf((string) ($_POST['csrf_token'] ?? ''))) {
        setFlash('error', 'Token keamanan tidak valid.');
        header('Location: pesanan.php');
        exit;
    }

    $id     = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT) ?: 0;
    $status = (string) ($_POST['status'] ?? '');

    if ($id > 0 && in_array($status, $daftarStatus, true)) {
        $stmt = $pdo->prepare('UPDATE pesanan SET status = :status WHERE id = :id');
        $stmt->execute([':status' => $status, ':id' => $id]);
        setFlash('ok', 'Status pesanan berhasil diperbarui menjadi ' . $status . '.');
    } else {
        setFlash('error', 'Data status pesanan tidak valid.');
    }

    header('Location: pesanan.php');
    exit;
}

$filterStatus = (string) ($_GET['status'] ?? '');
$sql = 'SELECT ps.*, pr.nama AS nama_produk
        FROM pesanan ps
        INNER JOIN produk pr ON ps.produk_id = pr.id';
$params = [];

if (in_array($filterStatus, $daftarStatus, true)) {
    $sql .= ' WHERE ps.status = :status';
    $params[':status'] = $filterStatus;
}
$sql .= ' ORDER BY ps.created_at DESC, ps.id DESC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$pesananList = $stmt->fetchAll();

$flash = getFlash();
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kelola Pesanan — Ocong Ku Store</title>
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
    <a href="index.php">Ringkasan</a>
    <a href="produk.php">Produk</a>
    <a href="kategori.php">Kategori</a>
    <a href="pesanan.php" class="active">Pesanan</a>
  </nav>

  <main class="admin-container">
    <?php if ($flash): ?>
      <div class="alert <?= $flash['tipe'] === 'error' ? 'alert-error' : '' ?>">
        <?= e($flash['pesan']) ?>
      </div>
    <?php endif; ?>

    <div class="actions-inline" style="flex-wrap: wrap; margin-bottom: 24px;">
      <a href="pesanan.php" class="btn btn-sm <?= $filterStatus === '' ? '' : 'btn-outline' ?>">Semua</a>
      <?php foreach ($daftarStatus as $st): ?>
        <a href="pesanan.php?status=<?= urlencode($st) ?>" class="btn btn-sm <?= $filterStatus === $st ? '' : 'btn-outline' ?>">
          <?= e($st) ?>
        </a>
      <?php endforeach; ?>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Kode &amp; Tanggal</th>
            <th>Pembeli &amp; Alamat</th>
            <th>Produk</th>
            <th>Total</th>
            <th>Status Pesanan</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($pesananList)): ?>
            <tr><td colspan="5" class="empty-state">Tidak ada pesanan pada filter ini.</td></tr>
          <?php else: ?>
            <?php foreach ($pesananList as $ps): ?>
              <tr>
                <td>
                  <strong><?= e($ps['kode_pesanan']) ?></strong><br>
                  <small style="color: #666662;"><?= e($ps['created_at']) ?></small>
                </td>
                <td>
                  <strong><?= e($ps['nama_pembeli']) ?></strong> (<?= e($ps['no_hp']) ?>)<br>
                  <small style="color: #666662;"><?= e($ps['alamat']) ?></small>
                  <?php if (!empty($ps['catatan'])): ?>
                    <br><small>Catatan: <?= e($ps['catatan']) ?></small>
                  <?php endif; ?>
                </td>
                <td>
                  <?= e($ps['nama_produk']) ?><br>
                  <small style="color: #666662;">Ukuran <?= e($ps['ukuran']) ?> &times; <?= (int) $ps['jumlah'] ?></small>
                </td>
                <td><?= e(formatRupiah((int) $ps['total_harga'])) ?></td>
                <td>
                  <form method="POST" action="pesanan.php" class="actions-inline">
                    <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">
                    <input type="hidden" name="id" value="<?= (int) $ps['id'] ?>">
                    <select name="status" aria-label="Status pesanan" style="padding: 6px 8px; border: 1px solid #c8c8c4;">
                      <?php foreach ($daftarStatus as $st): ?>
                        <option value="<?= e($st) ?>" <?= $ps['status'] === $st ? 'selected' : '' ?>>
                          <?= e($st) ?>
                        </option>
                      <?php endforeach; ?>
                    </select>
                    <button type="submit" class="btn btn-sm">Simpan</button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          <?php endif; ?>
        </tbody>
      </table>
    </div>
  </main>
</body>
</html>
