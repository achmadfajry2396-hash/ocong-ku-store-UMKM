<?php
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
        'use_only_cookies' => true,
    ]);
    session_start();
}

/**
 * Cek apakah pengguna sudah login.
 */
function sudahLogin(): bool
{
    return isset($_SESSION['user_id'], $_SESSION['user_role']);
}

/**
 * Cek apakah pengguna adalah admin.
 */
function adalahAdmin(): bool
{
    return sudahLogin() && $_SESSION['user_role'] === 'admin';
}

/**
 * Wajib login sebagai admin untuk mengakses halaman dashboard.
 */
function wajibAdmin(): void
{
    if (!adalahAdmin()) {
        header('Location: ../login.php');
        exit;
    }
}
