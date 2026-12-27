<?php
declare(strict_types=1);

/**
 * Konfigurasi koneksi database MySQL menggunakan PDO & Prepared Statements.
 * Sesuaikan DB_USER / DB_PASS bila XAMPP Anda menggunakan password khusus.
 */
define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'ocong_ku_store');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

define('BASE_URL', '/ocong-ku-store');
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('UPLOAD_URL', 'uploads/');
define('MAX_UPLOAD_BYTES', 2 * 1024 * 1024); // 2 MB

$dsn = sprintf(
    'mysql:host=%s;dbname=%s;charset=%s',
    DB_HOST,
    DB_NAME,
    DB_CHARSET
);

$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
} catch (PDOException $e) {
    http_response_code(500);
    exit('Koneksi database gagal. Pastikan MySQL di XAMPP aktif dan database ocong_ku_store sudah diimpor.');
}
