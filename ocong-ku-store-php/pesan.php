<?php
declare(strict_types=1);

require_once __DIR__ . '/config/koneksi.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

if (!verifikasiCsrf((string) ($_POST['csrf_token'] ?? ''))) {
    setFlash('error', 'Token keamanan tidak valid. Silakan ulangi pemesanan.');
    header('Location: index.php');
    exit;
}

$produkId    = filter_input(INPUT_POST, 'produk_id', FILTER_VALIDATE_INT);
$jumlah      = filter_input(INPUT_POST, 'jumlah', FILTER_VALIDATE_INT);
$ukuran      = trim((string) ($_POST['ukuran'] ?? 'All Size'));
$namaPembeli = trim((string) ($_POST['nama_pembeli'] ?? ''));
$noHp        = trim((string) ($_POST['no_hp'] ?? ''));
$alamat      = trim((string) ($_POST['alamat'] ?? ''));
$catatan     = trim((string) ($_POST['catatan'] ?? ''));

if (!$produkId || !$jumlah || $jumlah < 1 || $namaPembeli === '' || $noHp === '' || $alamat === '') {
    setFlash('error', 'Mohon lengkapi semua data pemesanan dengan benar.');
    header('Location: detail.php?id=' . (int) $produkId);
    exit;
}

try {
    $pdo->beginTransaction();

    // Kunci baris produk agar stok konsisten
    $stmtProduk = $pdo->prepare('SELECT id, nama, harga, stok FROM produk WHERE id = :id FOR UPDATE');
    $stmtProduk->execute([':id' => $produkId]);
    $produk = $stmtProduk->fetch();

    if (!$produk) {
        $pdo->rollBack();
        setFlash('error', 'Produk tidak ditemukan.');
        header('Location: index.php');
        exit;
    }

    if ((int) $produk['stok'] < $jumlah) {
        $pdo->rollBack();
        setFlash('error', 'Stok tidak mencukupi. Sisa stok: ' . (int) $produk['stok'] . ' pcs.');
        header('Location: detail.php?id=' . $produkId);
        exit;
    }

    $totalHarga  = (int) $produk['harga'] * $jumlah;
    $kodePesanan = 'OKS-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
    $userId      = sudahLogin() ? (int) $_SESSION['user_id'] : null;

    $stmtInsert = $pdo->prepare(
        'INSERT INTO pesanan (kode_pesanan, produk_id, user_id, nama_pembeli, no_hp, alamat, ukuran, jumlah, total_harga, catatan, status)
         VALUES (:kode, :produk_id, :user_id, :nama, :hp, :alamat, :ukuran, :jumlah, :total, :catatan, :status)'
    );
    $stmtInsert->execute([
        ':kode'      => $kodePesanan,
        ':produk_id' => $produkId,
        ':user_id'   => $userId,
        ':nama'      => $namaPembeli,
        ':hp'        => $noHp,
        ':alamat'    => $alamat,
        ':ukuran'    => $ukuran,
        ':jumlah'    => $jumlah,
        ':total'     => $totalHarga,
        ':catatan'   => $catatan,
        ':status'    => 'Menunggu',
    ]);

    $stmtStok = $pdo->prepare('UPDATE produk SET stok = stok - :qty WHERE id = :id');
    $stmtStok->execute([':qty' => $jumlah, ':id' => $produkId]);

    $pdo->commit();

    setFlash('ok', "Pesanan {$kodePesanan} berhasil dikirim! Total: " . formatRupiah($totalHarga));
    header('Location: detail.php?id=' . $produkId);
    exit;
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    setFlash('error', 'Gagal memproses pesanan. Silakan coba kembali.');
    header('Location: detail.php?id=' . $produkId);
    exit;
}
