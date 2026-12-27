<?php
declare(strict_types=1);

require_once __DIR__ . '/config/koneksi.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/helpers.php';

// Ambil semua kategori untuk filter sidebar
$stmtKat = $pdo->query('SELECT id, nama, slug FROM kategori ORDER BY nama ASC');
$kategoriList = $stmtKat->fetchAll();

// Parameter filter kategori & pencarian SQL LIKE
$slugAktif = trim((string) ($_GET['kategori'] ?? ''));
$kataKunci = trim((string) ($_GET['q'] ?? ''));

$sql = 'SELECT p.*, k.nama AS nama_kategori, k.slug AS slug_kategori
        FROM produk p
        INNER JOIN kategori k ON p.kategori_id = k.id
        WHERE 1 = 1';
$params = [];

if ($slugAktif !== '') {
    $sql .= ' AND k.slug = :slug';
    $params[':slug'] = $slugAktif;
}

if ($kataKunci !== '') {
    $sql .= ' AND (p.nama LIKE :cari OR p.deskripsi LIKE :cari2)';
    $likeValue = '%' . $kataKunci . '%';
    $params[':cari'] = $likeValue;
    $params[':cari2'] = $likeValue;
}

$sql .= ' ORDER BY p.created_at DESC, p.id DESC';

$stmtProduk = $pdo->prepare($sql);
$stmtProduk->execute($params);
$produkList = $stmtProduk->fetchAll();

$judulBagian = 'Semua Produk';
foreach ($kategoriList as $kat) {
    if ($kat['slug'] === $slugAktif) {
        $judulBagian = $kat['nama'];
        break;
    }
}
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ocong Ku Store — Katalog &amp; Pemesanan UMKM</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
  <header class="mobile-header">
    <a href="index.php" class="rail-action">Ocong Ku Store</a>
    <button type="button" class="rail-action" data-menu-toggle>Menu</button>
  </header>

  <nav class="mobile-menu-panel" data-menu-panel aria-label="Menu Mobile">
    <div class="nav-vertical">
      <a href="index.php" class="<?= $slugAktif === '' ? 'active' : '' ?>">Semua Produk</a>
      <?php foreach ($kategoriList as $kat): ?>
        <a href="index.php?kategori=<?= e($kat['slug']) ?>" class="<?= $slugAktif === $kat['slug'] ? 'active' : '' ?>">
          <?= e($kat['nama']) ?>
        </a>
      <?php endforeach; ?>
      <span class="nav-divider"></span>
      <?php if (adalahAdmin()): ?>
        <a href="admin/index.php">Dashboard Admin</a>
        <a href="logout.php">Keluar</a>
      <?php else: ?>
        <a href="login.php">Login / Admin</a>
      <?php endif; ?>
    </div>
  </nav>

  <div class="store-shell">
    <!-- Rail Kiri -->
    <aside class="rail-left">
      <div>
        <a href="index.php" class="brand-link" aria-label="Ocong Ku Store">
          <svg viewBox="0 0 210 92" fill="none" xmlns="http://www.w3.org/2000/svg" class="brand-logo">
            <path d="M8 53C42 46 88 38 142 35C166 33.5 186 33 198 34" stroke="#0A0A0A" stroke-width="4.2" stroke-linecap="round"/>
            <path d="M27 21C16 25 11 40 14 54C16 64 26 66 35 58C44 50 45 33 38 24C34 19 29 19 24 22" stroke="#0A0A0A" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M68 25C58 24 50 34 50 46C50 56 57 62 68 56" stroke="#0A0A0A" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M85 26C77 30 74 41 76 50C78 57 86 58 92 52C98 46 98 34 92 27C89 24 85 24 82 26" stroke="#0A0A0A" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M107 54L112 24L124 53L131 21" stroke="#0A0A0A" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M158 25C148 22 138 30 137 42C136 53 144 58 153 53C159 50 162 43 162 38L149 41M161 38L155 72C153 79 144 82 136 77" stroke="#0A0A0A" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M174 12L169 57M187 24L172 41L185 56" stroke="#0A0A0A" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M192 28C190 40 190 50 196 51C201 52 204 42 205 27C205 42 202 68 197 82" stroke="#0A0A0A" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="16" y="86" fill="#0A0A0A" font-size="10" font-weight="700" letter-spacing="3.4">STORE</text>
          </svg>
        </a>

        <nav class="nav-vertical" aria-label="Kategori Produk">
          <a href="index.php" class="<?= $slugAktif === '' ? 'active' : '' ?>">Semua Produk</a>
          <?php foreach ($kategoriList as $kat): ?>
            <a href="index.php?kategori=<?= e($kat['slug']) ?>" class="<?= $slugAktif === $kat['slug'] ? 'active' : '' ?>">
              <?= e($kat['nama']) ?>
            </a>
          <?php endforeach; ?>
          <span class="nav-divider"></span>
          <?php if (adalahAdmin()): ?>
            <a href="admin/index.php">Dashboard Admin</a>
            <a href="logout.php">Keluar</a>
          <?php elseif (sudahLogin()): ?>
            <a href="logout.php">Keluar (<?= e($_SESSION['user_nama']) ?>)</a>
          <?php else: ?>
            <a href="login.php">Login / Admin</a>
            <a href="register.php">Daftar Akun</a>
          <?php endif; ?>
        </nav>
      </div>

      <p class="rail-footer-meta">ID / RP</p>
    </aside>

    <!-- Konten Tengah -->
    <main class="store-main">
      <div class="promo-bar" data-promo-bar>
        <span>Gratis ongkir pembelian min. Rp 300.000</span>
        <button type="button" data-promo-close>Tutup</button>
      </div>

      <section class="hero-banner" aria-label="Koleksi Unggulan Ocong Ku Store">
        <div class="hero-content">
          <p class="hero-kicker">Koleksi UMKM Lokal</p>
          <h1 class="hero-title">Ocong Ku Store</h1>
          <a href="#katalog" class="btn btn-outline">Jelajahi Katalog</a>
        </div>
      </section>

      <section id="katalog">
        <div class="catalog-toolbar">
          <h2 class="catalog-heading">
            <?= e($judulBagian) ?> (<?= count($produkList) ?>)
          </h2>

          <form method="GET" action="index.php" class="search-form">
            <?php if ($slugAktif !== ''): ?>
              <input type="hidden" name="kategori" value="<?= e($slugAktif) ?>">
            <?php endif; ?>
            <input
              id="search-input"
              type="search"
              name="q"
              value="<?= e($kataKunci) ?>"
              placeholder="Cari produk..."
              class="search-input"
              aria-label="Cari produk"
            >
            <button type="submit" class="btn btn-sm">Cari</button>
            <?php if ($kataKunci !== '' || $slugAktif !== ''): ?>
              <a href="index.php" class="btn btn-outline btn-sm">Reset</a>
            <?php endif; ?>
          </form>
        </div>

        <?php if (count($produkList) === 0): ?>
          <p class="empty-state">Tidak ada produk yang cocok dengan pencarian atau kategori tersebut.</p>
        <?php else: ?>
          <div class="product-grid">
            <?php foreach ($produkList as $produk): ?>
              <article class="product-card">
                <a href="detail.php?id=<?= (int) $produk['id'] ?>" class="product-thumb">
                  <?php if (!empty($produk['gambar']) && file_exists(UPLOAD_DIR . $produk['gambar'])): ?>
                    <img
                      src="<?= e(UPLOAD_URL . $produk['gambar']) ?>"
                      alt="<?= e($produk['nama']) ?>"
                    >
                  <?php else: ?>
                    <span class="product-placeholder"><?= e($produk['nama']) ?></span>
                  <?php endif; ?>
                </a>
                <div class="product-meta">
                  <p class="product-cat"><?= e($produk['nama_kategori']) ?></p>
                  <h3 class="product-name">
                    <a href="detail.php?id=<?= (int) $produk['id'] ?>"><?= e($produk['nama']) ?></a>
                  </h3>
                  <p class="product-price"><?= e(formatRupiah((int) $produk['harga'])) ?></p>
                </div>
              </article>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </section>
    </main>

    <!-- Rail Kanan -->
    <aside class="rail-right">
      <div class="rail-right-top">
        <button type="button" class="rail-action" data-focus-search>Cari</button>
        <a href="login.php" class="rail-action">
          <?= adalahAdmin() ? 'Admin' : 'Akun' ?>
        </a>
      </div>
      <p class="rail-footer-meta">&copy; <?= date('Y') ?> Ocong Ku</p>
    </aside>
  </div>

  <script src="assets/js/app.js"></script>
</body>
</html>
