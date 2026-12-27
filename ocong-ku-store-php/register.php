<?php
declare(strict_types=1);

require_once __DIR__ . '/config/koneksi.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/helpers.php';

$error = '';
$sukses = '';
$nama = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifikasiCsrf((string) ($_POST['csrf_token'] ?? ''))) {
        $error = 'Token keamanan tidak valid.';
    } else {
        $nama     = trim((string) ($_POST['nama'] ?? ''));
        $email    = trim((string) ($_POST['email'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');
        $konfirm  = (string) ($_POST['konfirmasi_password'] ?? '');

        if ($nama === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $error = 'Nama dan alamat email yang valid wajib diisi.';
        } elseif (strlen($password) < 6) {
            $error = 'Password minimal 6 karakter.';
        } elseif ($password !== $konfirm) {
            $error = 'Konfirmasi password tidak cocok.';
        } else {
            $stmtCek = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
            $stmtCek->execute([':email' => $email]);

            if ($stmtCek->fetch()) {
                $error = 'Email tersebut sudah terdaftar.';
            } else {
                $hash = password_hash($password, PASSWORD_DEFAULT);
                $stmtInsert = $pdo->prepare(
                    'INSERT INTO users (nama, email, password, role) VALUES (:nama, :email, :password, :role)'
                );
                $stmtInsert->execute([
                    ':nama'     => $nama,
                    ':email'    => $email,
                    ':password' => $hash,
                    ':role'     => 'pelanggan',
                ]);
                $sukses = 'Akun berhasil dibuat. Silakan login.';
                $nama = '';
                $email = '';
            }
        }
    }
}
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Daftar Akun — Ocong Ku Store</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
  <main class="auth-page">
    <section class="auth-card">
      <h1>Daftar Akun</h1>
      <p class="auth-subtitle">Buat akun pelanggan baru Ocong Ku Store.</p>

      <?php if ($error !== ''): ?>
        <div class="alert alert-error"><?= e($error) ?></div>
      <?php endif; ?>
      <?php if ($sukses !== ''): ?>
        <div class="alert"><?= e($sukses) ?> <a href="login.php" style="text-decoration: underline;">Login sekarang</a></div>
      <?php endif; ?>

      <form method="POST" action="register.php" class="form-stack">
        <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">

        <div class="form-field">
          <label for="nama">Nama Lengkap</label>
          <input id="nama" type="text" name="nama" value="<?= e($nama) ?>" required placeholder="Nama Anda">
        </div>

        <div class="form-field">
          <label for="email">Email</label>
          <input id="email" type="email" name="email" value="<?= e($email) ?>" required placeholder="email@contoh.com">
        </div>

        <div class="form-field">
          <label for="password">Password (min. 6 karakter)</label>
          <input id="password" type="password" name="password" required>
        </div>

        <div class="form-field">
          <label for="konfirmasi_password">Konfirmasi Password</label>
          <input id="konfirmasi_password" type="password" name="konfirmasi_password" required>
        </div>

        <button type="submit" class="btn">Daftar Sekarang</button>
      </form>

      <p class="auth-subtitle" style="margin-top: 20px; margin-bottom: 0;">
        Sudah punya akun? <a href="login.php" style="text-decoration: underline; color: #0a0a0a;">Masuk</a>
      </p>
    </section>
  </main>
</body>
</html>
