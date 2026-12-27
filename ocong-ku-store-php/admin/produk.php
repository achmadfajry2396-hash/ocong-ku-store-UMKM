<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/koneksi.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/helpers.php';

wajibAdmin();

$kategoriList = $pdo->query('SELECT id, nama FROM kategori ORDER BY nama ASC')->fetchAll();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifikasiCsrf((string) ($_POST['csrf_token'] ?? ''))) {
        setFlash('error', 'Token keamanan tidak valid.');
        header('Location: produk.php');
        exit;
    }

    $aksi = (string) ($_POST['aksi'] ?? '');

    if ($aksi === 'simpan') {
        $id         = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT) ?: 0;
        $kategoriId = filter_input(INPUT_POST, 'kategori_id', FILTER_VALIDATE_INT) ?: 0;
        $nama       = trim((string) ($_POST['nama'] ?? ''));
        $harga      = filter_input(INPUT_POST, 'harga', FILTER_VALIDATE_INT) ?: 0;
        $stok       = filter_input(INPUT_POST, 'stok', FILTER_VALIDATE_INT);
        $ukuran     = trim((string) ($_POST['ukuran'] ?? 'All Size'));
        $material   = trim((string) ($_POST['material'] ?? 'Katun Lokal'));
        $deskripsi  = trim((string) ($_POST['deskripsi'] ?? ''));
        $slug       = buatSlug($nama);

        if ($nama === '' || $kategoriId <= 0 || $harga <= 0 || $stok === false || $stok < 0) {
            setFlash('error', 'Lengkapi nama, kategori, harga (>0), dan stok (>=0) dengan benar.');
            header('Location: produk.php' . ($id > 0 ? '?edit=' . $id : ''));
            exit;
        }

        // Validasi dan upload gambar jika ada file baru
        $hasilUpload = uploadFotoProduk($_FILES['gambar'] ?? []);
        if (!$hasilUpload['ok']) {
            setFlash('error', $hasilUpload['error'] ?? 'Upload gagal.');
            header('Location: produk.php' . ($id > 0 ? '?edit=' . $id : ''));
            exit;
        }
        $namaFileBaru = $hasilUpload['nama_file'] ?? '';

        try {
            if ($id > 0) {
                $stmtOld = $pdo->prepare('SELECT gambar FROM produk WHERE id = :id LIMIT 1');
                $stmtOld->execute([':id' => $id]);
                $old = $stmtOld->fetch();
                $gambarFinal = $namaFileBaru !== '' ? $namaFileBaru : ($old['gambar'] ?? null);

                $stmt = $pdo->prepare(
                    'UPDATE produk
                     SET kategori_id = :kat, nama = :nama, slug = :slug, harga = :harga,
                         stok = :stok, ukuran = :ukuran, material = :material,
                         deskripsi = :desk, gambar = :gambar
                     WHERE id = :id'
                );
                $stmt->execute([
                    ':kat'      => $kategoriId,
                    ':nama'     => $nama,
                    ':slug'     => $slug . '-' . $id,
                    ':harga'    => $harga,
                    ':stok'     => $stok,
                    ':ukuran'   => $ukuran,
                    ':material' => $material,
                    ':desk'     => $deskripsi,
                    ':gambar'   => $gambarFinal,
                    ':id'       => $id,
                ]);

                // Hapus file foto lama jika diganti
                if ($namaFileBaru !== '' && !empty($old['gambar']) && file_exists(UPLOAD_DIR . $old['gambar'])) {
                    unlink(UPLOAD_DIR . $old['gambar']);
                }
                setFlash('ok', 'Produk berhasil diperbarui.');
            } else {
                $stmt = $pdo->prepare(
                    'INSERT INTO produk (kategori_id, nama, slug, harga, stok, ukuran, material, deskripsi, gambar)
                     VALUES (:kat, :nama, :slug, :harga, :stok, :ukuran, :material, :desk, :gambar)'
                );
                $stmt->execute([
                    ':kat'      => $kategoriId,
                    ':nama'     => $nama,
                    ':slug'     => $slug . '-' . strtolower(bin2hex(random_bytes(2))),
                    ':harga'    => $harga,
                    ':stok'     => $stok,
                    ':ukuran'   => $ukuran,
                    ':material' => $material,
                    ':desk'     => $deskripsi,
                    ':gambar'   => $namaFileBaru !== '' ? $namaFileBaru : null,
                ]);
                setFlash('ok', 'Produk baru berhasil ditambahkan.');
            }
        } catch (PDOException $e) {
            setFlash('error', 'Gagal menyimpan produk. Pastikan kategori valid.');
        }

        header('Location: produk.php');
        exit;
    }

    if ($aksi === 'hapus') {
        $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT) ?: 0;
        if ($id > 0) {
            try {
                $stmtImg = $pdo->prepare('SELECT gambar FROM produk WHERE id = :id LIMIT 1');
                $stmtImg->execute([':id' => $id]);
                $img = $stmtImg->fetchColumn();

                $stmtDel = $pdo->prepare('DELETE FROM produk WHERE id = :id');
                $stmtDel->execute([':id' => $id]);

                if ($img && file_exists(UPLOAD_DIR . $img)) {
                    unlink(UPLOAD_DIR . $img);
                }
                setFlash('ok', 'Produk berhasil dihapus.');
            } catch (PDOException $e) {
                setFlash('error', 'Produk tidak dapat dihapus karena tercatat pada riwayat pesanan.');
            }
        }
        header('Location: produk.php');
        exit;
    }
}

$editData = null;
$editId = filter_input(INPUT_GET, 'edit', FILTER_VALIDATE_INT);
if ($editId && $editId > 0) {
    $stmtEdit = $pdo->prepare('SELECT * FROM produk WHERE id = :id LIMIT 1');
    $stmtEdit->execute([':id' => $editId]);
    $editData = $stmtEdit->fetch() ?: null;
}

$produkList = $pdo->query(
    'SELECT p.*, k.nama AS nama_kategori
     FROM produk p
     INNER JOIN kategori k ON p.kategori_id = k.id
     ORDER BY p.id DESC'
)->fetchAll();

$flash = getFlash();
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kelola Produk — Ocong Ku Store</title>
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
    <a href="produk.php" class="active">Produk</a>
    <a href="kategori.php">Kategori</a>
    <a href="pesanan.php">Pesanan</a>
  </nav>

  <main class="admin-container">
    <?php if ($flash): ?>
      <div class="alert <?= $flash['tipe'] === 'error' ? 'alert-error' : '' ?>">
        <?= e($flash['pesan']) ?>
      </div>
    <?php endif; ?>

    <section class="panel-box">
      <h1 class="catalog-heading" style="margin-bottom: 16px;">
        <?= $editData ? 'Edit Produk' : 'Tambah Produk Baru' ?>
      </h1>
      <form method="POST" action="produk.php" enctype="multipart/form-data" class="form-grid">
        <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">
        <input type="hidden" name="aksi" value="simpan">
        <input type="hidden" name="id" value="<?= (int) ($editData['id'] ?? 0) ?>">

        <div class="form-field">
          <label for="nama">Nama Produk</label>
          <input id="nama" type="text" name="nama" value="<?= e($editData['nama'] ?? '') ?>" required>
        </div>

        <div class="form-field">
          <label for="kategori_id">Kategori</label>
          <select id="kategori_id" name="kategori_id" required>
            <?php foreach ($kategoriList as $kat): ?>
              <option value="<?= (int) $kat['id'] ?>" <?= ((int) ($editData['kategori_id'] ?? 0) === (int) $kat['id']) ? 'selected' : '' ?>>
                <?= e($kat['nama']) ?>
              </option>
            <?php endforeach; ?>
          </select>
        </div>

        <div class="form-field">
          <label for="harga">Harga (Rp)</label>
          <input id="harga" type="number" name="harga" min="1000" value="<?= (int) ($editData['harga'] ?? 0) ?>" required>
        </div>

        <div class="form-field">
          <label for="stok">Stok</label>
          <input id="stok" type="number" name="stok" min="0" value="<?= (int) ($editData['stok'] ?? 0) ?>" required>
        </div>

        <div class="form-field">
          <label for="ukuran">Ukuran (pisahkan koma)</label>
          <input id="ukuran" type="text" name="ukuran" value="<?= e($editData['ukuran'] ?? 'S, M, L, XL') ?>">
        </div>

        <div class="form-field">
          <label for="material">Material</label>
          <input id="material" type="text" name="material" value="<?= e($editData['material'] ?? 'Katun Lokal') ?>">
        </div>

        <div class="form-field form-field-full">
          <label for="deskripsi">Deskripsi</label>
          <textarea id="deskripsi" name="deskripsi" rows="3"><?= e($editData['deskripsi'] ?? '') ?></textarea>
        </div>

        <div class="form-field form-field-full">
          <label for="gambar">Foto Produk (JPG/JPEG/PNG/WEBP, maks. 2 MB)</label>
          <input id="gambar" type="file" name="gambar" accept=".jpg,.jpeg,.png,.webp">
          <?php if (!empty($editData['gambar']) && file_exists(UPLOAD_DIR . $editData['gambar'])): ?>
            <img src="../<?= e(UPLOAD_URL . $editData['gambar']) ?>" alt="Foto saat ini" class="table-thumb" style="margin-top: 8px;">
          <?php endif; ?>
        </div>

        <div class="form-field-full actions-inline">
          <button type="submit" class="btn"><?= $editData ? 'Simpan Perubahan' : 'Simpan Produk' ?></button>
          <?php if ($editData): ?>
            <a href="produk.php" class="btn btn-outline">Batal</a>
          <?php endif; ?>
        </div>
      </form>
    </section>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Foto</th>
            <th>Produk</th>
            <th>Kategori</th>
            <th>Harga</th>
            <th>Stok</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($produkList)): ?>
            <tr><td colspan="6" class="empty-state">Belum ada produk.</td></tr>
          <?php else: ?>
            <?php foreach ($produkList as $produk): ?>
              <tr>
                <td>
                  <?php if (!empty($produk['gambar']) && file_exists(UPLOAD_DIR . $produk['gambar'])): ?>
                    <img src="../<?= e(UPLOAD_URL . $produk['gambar']) ?>" alt="<?= e($produk['nama']) ?>" class="table-thumb">
                  <?php else: ?>
                    <span class="spec-label">No Img</span>
                  <?php endif; ?>
                </td>
                <td>
                  <strong><?= e($produk['nama']) ?></strong><br>
                  <small style="color: #666662;"><?= e($produk['ukuran']) ?></small>
                </td>
                <td><?= e($produk['nama_kategori']) ?></td>
                <td><?= e(formatRupiah((int) $produk['harga'])) ?></td>
                <td><?= (int) $produk['stok'] ?></td>
                <td>
                  <div class="actions-inline">
                    <a href="produk.php?edit=<?= (int) $produk['id'] ?>" class="btn btn-outline btn-sm">Edit</a>
                    <form method="POST" action="produk.php" data-confirm="Hapus produk ini?">
                      <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">
                      <input type="hidden" name="aksi" value="hapus">
                      <input type="hidden" name="id" value="<?= (int) $produk['id'] ?>">
                      <button type="submit" class="btn btn-danger btn-sm">Hapus</button>
                    </form>
                  </div>
                </td>
              </tr>
            <?php endforeach; ?>
          <?php endif; ?>
        </tbody>
      </table>
    </div>
  </main>

  <script src="../assets/js/app.js"></script>
</body>
</html>
