<?php
declare(strict_types=1);

require_once __DIR__ . '/config/koneksi.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/helpers.php';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if (!$id || $id <= 0) {
    header('Location: index.php');
    exit;
}

$stmt = $pdo->prepare(
    'SELECT p.*, k.nama AS nama_kategori, k.slug AS slug_kategori
     FROM produk p
     INNER JOIN kategori k ON p.kategori_id = k.id
     WHERE p.id = :id
     LIMIT 1'
);
$stmt->execute([':id' => $id]);
$produk = $stmt->fetch();

if (!$produk) {
    http_response_code(404);
    exit('Produk tidak ditemukan.');
}

$ukuranList = array_filter(array_map('trim', explode(',', (string) $produk['ukuran'])));
if (empty($ukuranList)) {
    $ukuranList = ['All Size'];
}

$flash = getFlash();
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($produk['nama']) ?> — Ocong Ku Store</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
  <header class="admin-header">
    <a href="index.php" class="rail-action">&larr; Kembali ke Katalog</a>
    <a href="index.php" class="catalog-heading">Ocong Ku Store</a>
    <a href="login.php" class="rail-action"><?= adalahAdmin() ? 'Admin' : 'Akun' ?></a>
  </header>

  <main class="admin-container">
    <?php if ($flash): ?>
      <div class="alert <?= $flash['tipe'] === 'error' ? 'alert-error' : '' ?>">
        <?= e($flash['pesan']) ?>
      </div>
    <?php endif; ?>

    <section class="detail-layout">
      <div class="detail-gallery">
        <?php if (!empty($produk['gambar']) && file_exists(UPLOAD_DIR . $produk['gambar'])): ?>
          <img
            src="<?= e(UPLOAD_URL . $produk['gambar']) ?>"
            alt="<?= e($produk['nama']) ?>"
          >
        <?php else: ?>
          <span class="product-placeholder"><?= e($produk['nama']) ?></span>
        <?php endif; ?>
      </div>

      <div class="detail-info">
        <p class="product-cat"><?= e($produk['nama_kategori']) ?></p>
        <h1><?= e($produk['nama']) ?></h1>
        <p class="detail-price" data-unit-price="<?= (int) $produk['harga'] ?>">
          <?= e(formatRupiah((int) $produk['harga'])) ?>
        </p>

        <p><?= nl2br(e($produk['deskripsi'])) ?></p>

        <div class="spec-list">
          <div class="spec-row">
            <span class="spec-label">Material</span>
            <span><?= e($produk['material']) ?></span>
          </div>
          <div class="spec-row">
            <span class="spec-label">Stok Tersedia</span>
            <span><?= (int) $produk['stok'] ?> pcs</span>
          </div>
        </div>

        <?php if ((int) $produk['stok'] > 0): ?>
          <form method="POST" action="pesan.php" class="form-stack">
            <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">
            <input type="hidden" name="produk_id" value="<?= (int) $produk['id'] ?>">

            <div class="form-grid">
              <div class="form-field">
                <label for="ukuran">Ukuran</label>
                <select id="ukuran" name="ukuran" required>
                  <?php foreach ($ukuranList as $uk): ?>
                    <option value="<?= e($uk) ?>"><?= e($uk) ?></option>
                  <?php endforeach; ?>
                </select>
              </div>
              <div class="form-field">
                <label for="jumlah-input">Jumlah</label>
                <input
                  id="jumlah-input"
                  type="number"
                  name="jumlah"
                  min="1"
                  max="<?= (int) $produk['stok'] ?>"
                  value="1"
                  required
                >
              </div>
            </div>

            <div class="form-field">
              <label for="nama_pembeli">Nama Lengkap</label>
              <input id="nama_pembeli" type="text" name="nama_pembeli" required placeholder="Nama penerima">
            </div>

            <div class="form-field">
              <label for="no_hp">Nomor HP / WhatsApp</label>
              <input id="no_hp" type="tel" name="no_hp" required placeholder="0812xxxxxxxx">
            </div>

            <div class="form-field">
              <label for="alamat">Alamat Pengiriman Lengkap</label>
              <textarea id="alamat" name="alamat" rows="3" required placeholder="Jalan, nomor, kecamatan, kota, kode pos"></textarea>
            </div>

            <div class="form-field">
              <label for="catatan">Catatan (Opsional)</label>
              <input id="catatan" type="text" name="catatan" placeholder="Misal: kirim sore hari">
            </div>

            <div class="spec-row">
              <span class="spec-label">Estimasi Total</span>
              <strong data-total-preview><?= e(formatRupiah((int) $produk['harga'])) ?></strong>
            </div>

            <button type="submit" class="btn">Pesan Sekarang</button>
          </form>
        <?php else: ?>
          <p class="alert alert-error">Mohon maaf, stok produk ini sedang habis.</p>
        <?php endif; ?>
      </div>
    </section>
  </main>

  <script src="assets/js/app.js"></script>
</body>
</html>
