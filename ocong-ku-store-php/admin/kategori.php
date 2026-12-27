<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/koneksi.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/helpers.php';

wajibAdmin();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifikasiCsrf((string) ($_POST['csrf_token'] ?? ''))) {
        setFlash('error', 'Token keamanan tidak valid.');
        header('Location: kategori.php');
        exit;
    }

    $aksi = (string) ($_POST['aksi'] ?? '');

    if ($aksi === 'simpan') {
        $id        = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT) ?: 0;
        $nama      = trim((string) ($_POST['nama'] ?? ''));
        $deskripsi = trim((string) ($_POST['deskripsi'] ?? ''));
        $slug      = buatSlug($nama);

        if ($nama === '' || $slug === '') {
            setFlash('error', 'Nama kategori wajib diisi.');
        } else {
            try {
                if ($id > 0) {
                    $stmt = $pdo->prepare('UPDATE kategori SET nama = :nama, slug = :slug, deskripsi = :desk WHERE id = :id');
                    $stmt->execute([':nama' => $nama, ':slug' => $slug, ':desk' => $deskripsi, ':id' => $id]);
                    setFlash('ok', 'Kategori berhasil diperbarui.');
                } else {
                    $stmt = $pdo->prepare('INSERT INTO kategori (nama, slug, deskripsi) VALUES (:nama, :slug, :desk)');
                    $stmt->execute([':nama' => $nama, ':slug' => $slug, ':desk' => $deskripsi]);
                    setFlash('ok', 'Kategori baru berhasil ditambahkan.');
                }
            } catch (PDOException $e) {
                setFlash('error', 'Nama atau slug kategori sudah digunakan.');
            }
        }
        header('Location: kategori.php');
        exit;
    }

    if ($aksi === 'hapus') {
        $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT) ?: 0;
        if ($id > 0) {
            $stmtCek = $pdo->prepare('SELECT COUNT(*) FROM produk WHERE kategori_id = :id');
            $stmtCek->execute([':id' => $id]);
            if ((int) $stmtCek->fetchColumn() > 0) {
                setFlash('error', 'Kategori tidak dapat dihapus karena masih memiliki produk.');
            } else {
                $stmtDel = $pdo->prepare('DELETE FROM kategori WHERE id = :id');
                $stmtDel->execute([':id' => $id]);
                setFlash('ok', 'Kategori berhasil dihapus.');
            }
        }
        header('Location: kategori.php');
        exit;
    }
}

$editData = null;
$editId = filter_input(INPUT_GET, 'edit', FILTER_VALIDATE_INT);
if ($editId && $editId > 0) {
    $stmtEdit = $pdo->prepare('SELECT * FROM kategori WHERE id = :id LIMIT 1');
    $stmtEdit->execute([':id' => $editId]);
    $editData = $stmtEdit->fetch() ?: null;
}

$kategoriList = $pdo->query(
    'SELECT k.*, COUNT(p.id) AS total_produk
     FROM kategori k
     LEFT JOIN produk p ON p.kategori_id = k.id
     GROUP BY k.id
     ORDER BY k.nama ASC'
)->fetchAll();

$flash = getFlash();
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kelola Kategori — Ocong Ku Store</title>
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
    <a href="kategori.php" class="active">Kategori</a>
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
        <?= $editData ? 'Edit Kategori' : 'Tambah Kategori Baru' ?>
      </h1>
      <form method="POST" action="kategori.php" class="form-grid">
        <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">
        <input type="hidden" name="aksi" value="simpan">
        <input type="hidden" name="id" value="<?= (int) ($editData['id'] ?? 0) ?>">

        <div class="form-field">
          <label for="nama">Nama Kategori</label>
          <input id="nama" type="text" name="nama" value="<?= e($editData['nama'] ?? '') ?>" required placeholder="Contoh: Kemeja">
        </div>

        <div class="form-field">
          <label for="deskripsi">Deskripsi Singkat</label>
          <input id="deskripsi" type="text" name="deskripsi" value="<?= e($editData['deskripsi'] ?? '') ?>" placeholder="Keterangan kategori">
        </div>

        <div class="form-field-full actions-inline">
          <button type="submit" class="btn"><?= $editData ? 'Perbarui Kategori' : 'Simpan Kategori' ?></button>
          <?php if ($editData): ?>
            <a href="kategori.php" class="btn btn-outline">Batal</a>
          <?php endif; ?>
        </div>
      </form>
    </section>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Nama Kategori</th>
            <th>Slug</th>
            <th>Jumlah Produk</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($kategoriList)): ?>
            <tr><td colspan="4" class="empty-state">Belum ada kategori.</td></tr>
          <?php else: ?>
            <?php foreach ($kategoriList as $kat): ?>
              <tr>
                <td>
                  <strong><?= e($kat['nama']) ?></strong><br>
                  <small style="color: #666662;"><?= e($kat['deskripsi']) ?></small>
                </td>
                <td><?= e($kat['slug']) ?></td>
                <td><?= (int) $kat['total_produk'] ?></td>
                <td>
                  <div class="actions-inline">
                    <a href="kategori.php?edit=<?= (int) $kat['id'] ?>" class="btn btn-outline btn-sm">Edit</a>
                    <form method="POST" action="kategori.php" data-confirm="Hapus kategori ini?">
                      <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">
                      <input type="hidden" name="aksi" value="hapus">
                      <input type="hidden" name="id" value="<?= (int) $kat['id'] ?>">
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
