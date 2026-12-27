-- Database: ocong_ku_store
-- Project: Katalog & Pemesanan UMKM "Ocong Ku Store"
-- Engine: MySQL / MariaDB (XAMPP)

CREATE DATABASE IF NOT EXISTS `ocong_ku_store`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `ocong_ku_store`;

-- Tabel users (admin & pelanggan)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(100) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'pelanggan') NOT NULL DEFAULT 'pelanggan',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel kategori (relasi 1-ke-banyak ke produk)
CREATE TABLE IF NOT EXISTS `kategori` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(80) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `deskripsi` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel produk
CREATE TABLE IF NOT EXISTS `produk` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kategori_id` INT UNSIGNED NOT NULL,
  `nama` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(180) NOT NULL UNIQUE,
  `harga` INT UNSIGNED NOT NULL,
  `stok` INT UNSIGNED NOT NULL DEFAULT 0,
  `ukuran` VARCHAR(100) NOT NULL DEFAULT 'S, M, L, XL',
  `material` VARCHAR(150) NOT NULL DEFAULT 'Katun Lokal',
  `deskripsi` TEXT NULL,
  `gambar` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_produk_kategori` (`kategori_id`),
  INDEX `idx_produk_nama` (`nama`),
  CONSTRAINT `fk_produk_kategori`
    FOREIGN KEY (`kategori_id`) REFERENCES `kategori` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel pesanan
CREATE TABLE IF NOT EXISTS `pesanan` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode_pesanan` VARCHAR(30) NOT NULL UNIQUE,
  `produk_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `nama_pembeli` VARCHAR(120) NOT NULL,
  `no_hp` VARCHAR(25) NOT NULL,
  `alamat` TEXT NOT NULL,
  `ukuran` VARCHAR(40) NOT NULL DEFAULT 'All Size',
  `jumlah` INT UNSIGNED NOT NULL DEFAULT 1,
  `total_harga` INT UNSIGNED NOT NULL,
  `catatan` TEXT NULL,
  `status` ENUM('Menunggu', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan') NOT NULL DEFAULT 'Menunggu',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_pesanan_produk` (`produk_id`),
  INDEX `idx_pesanan_status` (`status`),
  CONSTRAINT `fk_pesanan_produk`
    FOREIGN KEY (`produk_id`) REFERENCES `produk` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_pesanan_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Akun Admin Default:
-- Email    : admin@ocongkustore.id
-- Password : password
-- Catatan  : Anda juga dapat mendaftar akun baru melalui register.php (role pelanggan)
--            lalu ubah kolom role menjadi 'admin' di phpMyAdmin jika diperlukan.
INSERT INTO `users` (`nama`, `email`, `password`, `role`) VALUES
('Admin Ocong Ku', 'admin@ocongkustore.id', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Data Awal Kategori
INSERT INTO `kategori` (`nama`, `slug`, `deskripsi`) VALUES
('Kaos', 'kaos', 'Kaos heavyweight potongan boxy dengan katun lokal 240gsm.'),
('Outerwear', 'outerwear', 'Jaket kerja kanvas dan lapisan luar tahan pakai.'),
('Hoodie', 'hoodie', 'Hoodie fleece tebal berpotongan santai untuk harian.'),
('Topi & Beanie', 'topi-beanie', 'Rajutan beanie dan penutup kepala minimalis.'),
('Celana', 'celana', 'Denim selvedge raw indigo dan bawahan potongan longgar.'),
('Aksesoris', 'aksesoris', 'Tas kanvas harian dan perlengkapan fungsional.');

-- Data Awal Produk
INSERT INTO `produk` (`kategori_id`, `nama`, `slug`, `harga`, `stok`, `ukuran`, `material`, `deskripsi`, `gambar`) VALUES
(1, 'Boxy Tee Washed Black', 'boxy-tee-washed-black', 185000, 24, 'S, M, L, XL', '100% Cotton Combed 240gsm', 'Kaos potongan boxy dengan kerah rib tebal dan efek washed hitam arang.', NULL),
(2, 'Canvas Work Jacket Olive', 'canvas-work-jacket-olive', 465000, 11, 'M, L, XL', 'Heavy Cotton Canvas 12oz', 'Jaket kerja resleting depan dengan kerah korduroi dan saku tempel lapang.', NULL),
(3, 'Heavyweight Hoodie Ash Grey', 'heavyweight-hoodie-ash-grey', 385000, 18, 'S, M, L, XL', 'Cotton Fleece 380gsm', 'Hoodie pullover tebal yang jatuh rapi dengan tudung berlapis ganda.', NULL),
(4, 'Ribbed Knit Beanie Charcoal', 'ribbed-knit-beanie-charcoal', 125000, 32, 'All Size', 'Soft Merino Blend Knit', 'Beanie rajut rib chunky dengan lipatan manset pas kepala.', NULL),
(5, 'Wide Selvedge Denim Indigo', 'wide-selvedge-denim-indigo', 520000, 9, '28, 30, 32, 34', '14oz Raw Indigo Selvedge', 'Celana jeans potongan longgar dengan jahitan kontras tembaga.', NULL),
(6, 'Utility Canvas Tote Natural', 'utility-canvas-tote-natural', 145000, 27, 'All Size', 'Duck Canvas 14oz', 'Tas jinjing kanvas tebal tanpa pemutih dengan saku dalam.', NULL);
