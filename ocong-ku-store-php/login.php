<?php
declare(strict_types=1);

require_once __DIR__ . '/config/koneksi.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/helpers.php';

if (adalahAdmin()) {
    header('Location: admin/index.php');
    exit;
}

$error = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifikasiCsrf((string) ($_POST['csrf_token'] ?? ''))) {
        $error = 'Token keamanan tidak valid.';
    } else {
        $email    = trim((string) ($_POST['email'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');

        if ($email === '' || $password === '') {
            $error = 'Email dan password wajib diisi.';
        } else {
            $stmt = $pdo->prepare('SELECT id, nama, email, password, role FROM users WHERE email = :email LIMIT 1');
            $stmt->execute([':email' => $email]);
            $user = $stmt->fetch();

            if ($user && password_verify($password, $user['password'])) {
                session_regenerate_id(true);
                $_SESSION['user_id']    = (int) $user['id'];
                $_SESSION['user_nama']  = $user['nama'];
                $_SESSION['user_email'] = $user['email'];
                $_SESSION['user_role']  = $user['role'];

                if ($user['role'] === 'admin') {
                    header('Location: admin/index.php');
                } else {
                    header('Location: index.php');
                }
                exit;
            }
            $error = 'Email atau password tidak sesuai.';
        }
    }
}
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login — Ocong Ku Store</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
  <main class="auth-page">
    <section class="auth-card">
      <h1>Login Ocong Ku Store</h1>
      <p class="auth-subtitle">Masuk untuk mengelola katalog atau memesan produk.</p>

      <?php if ($error !== ''): ?>
        <div class="alert alert-error"><?= e($error) ?></div>
      <?php endif; ?>

      <form method="POST" action="login.php" class="form-stack">
        <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>">

        <div class="form-field">
          <label for="email">Email</label>
          <input id="email" type="email" name="email" value="<?= e($email) ?>" required placeholder="admin@ocongkustore.id">
        </div>

        <div class="form-field">
          <label for="password">Password</label>
          <input id="password" type="password" name="password" required placeholder="Masukkan password">
        </div>

        <button type="submit" class="btn">Masuk</button>
      </form>

      <p class="auth-subtitle" style="margin-top: 20px; margin-bottom: 0;">
        Belum punya akun? <a href="register.php" style="text-decoration: underline; color: #0a0a0a;">Daftar di sini</a><br>
        <a href="index.php" style="text-decoration: underline; display: inline-block; margin-top: 8px;">&larr; Kembali ke Katalog</a>
      </p>
    </section>
  </main>
</body>
</html>
