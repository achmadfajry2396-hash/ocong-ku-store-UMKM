<?php
declare(strict_types=1);

/**
 * Escape output untuk mencegah XSS.
 */
function e(?string $value): string
{
    return htmlspecialchars($value ?? '', ENT_QUOTES, 'UTF-8');
}

/**
 * Format angka menjadi mata uang Rupiah.
 */
function formatRupiah(int|float $nominal): string
{
    return 'Rp ' . number_format((float) $nominal, 0, ',', '.');
}

/**
 * Membuat slug URL yang rapi dari teks.
 */
function buatSlug(string $teks): string
{
    $slug = strtolower(trim($teks));
    $slug = preg_replace('/[^a-z0-9\s-]/', '', $slug) ?? '';
    $slug = preg_replace('/[\s-]+/', '-', $slug) ?? '';
    return trim($slug, '-');
}

/**
 * Membuat dan memeriksa token CSRF untuk semua form POST.
 */
function csrfToken(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifikasiCsrf(string $token): bool
{
    if (empty($_SESSION['csrf_token']) || $token === '') {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Simpan & ambil flash message sementara di session.
 */
function setFlash(string $tipe, string $pesan): void
{
    $_SESSION['flash'] = ['tipe' => $tipe, 'pesan' => $pesan];
}

function getFlash(): ?array
{
    if (!isset($_SESSION['flash'])) {
        return null;
    }
    $flash = $_SESSION['flash'];
    unset($_SESSION['flash']);
    return $flash;
}

/**
 * Validasi dan upload foto produk:
 * - Cek error upload
 * - Cek ukuran maksimal (2 MB)
 * - Cek ekstensi (jpg, jpeg, png, webp)
 * - Cek tipe MIME asli menggunakan finfo
 * - Rename file secara acak agar aman
 *
 * @return array{ok: bool, nama_file?: string, error?: string}
 */
function uploadFotoProduk(array $file): array
{
    if (!isset($file['error']) || $file['error'] === UPLOAD_ERR_NO_FILE) {
        return ['ok' => true, 'nama_file' => ''];
    }

    if ($file['error'] !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'error' => 'Terjadi kesalahan saat mengunggah file gambar.'];
    }

    if ($file['size'] > MAX_UPLOAD_BYTES) {
        return ['ok' => false, 'error' => 'Ukuran file melebihi batas maksimal 2 MB.'];
    }

    $ekstensiDiizinkan = ['jpg', 'jpeg', 'png', 'webp'];
    $ekstensi = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ekstensi, $ekstensiDiizinkan, true)) {
        return ['ok' => false, 'error' => 'Format file tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.'];
    }

    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = $finfo ? finfo_file($finfo, $file['tmp_name']) : false;
    if ($finfo) {
        finfo_close($finfo);
    }

    $mimeDiizinkan = ['image/jpeg', 'image/png', 'image/webp'];
    if ($mime === false || !in_array($mime, $mimeDiizinkan, true)) {
        return ['ok' => false, 'error' => 'Tipe file tidak valid atau bukan gambar asli.'];
    }

    if (!is_dir(UPLOAD_DIR)) {
        mkdir(UPLOAD_DIR, 0755, true);
    }

    $namaBaru = 'produk_' . bin2hex(random_bytes(8)) . '.' . $ekstensi;
    $tujuan = UPLOAD_DIR . $namaBaru;

    if (!move_uploaded_file($file['tmp_name'], $tujuan)) {
        return ['ok' => false, 'error' => 'Gagal menyimpan file gambar ke folder uploads.'];
    }

    return ['ok' => true, 'nama_file' => $namaBaru];
}
