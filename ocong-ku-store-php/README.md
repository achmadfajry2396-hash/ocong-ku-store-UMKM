# Ocong Ku Store — Katalog & Pemesanan UMKM (PHP Native + MySQL + XAMPP)

Project web katalog dan pemesanan UMKM **Ocong Ku Store** yang dibangun menggunakan HTML5 semantik, CSS Native (Flexbox, Grid, Media Queries), JavaScript Vanilla, PHP Native (PDO Prepared Statements), dan MySQL.

## Struktur Folder

```
ocong-ku-store/
├── database.sql
├── config/
│   └── koneksi.php
├── includes/
│   ├── auth.php
│   └── helpers.php
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── uploads/
├── index.php
├── detail.php
├── pesan.php
├── login.php
├── register.php
├── logout.php
└── admin/
    ├── index.php
    ├── kategori.php
    ├── produk.php
    └── pesanan.php
```

## Langkah Instalasi & Menjalankan di XAMPP

1. **Salin folder project** ke dalam direktori `htdocs` XAMPP, misalnya:
   `C:\xampp\htdocs\ocong-ku-store\`
2. **Jalankan XAMPP Control Panel**, lalu klik **Start** pada layanan **Apache** dan **MySQL**.
3. **Buat & impor database:**
   - Buka browser ke `http://localhost/phpmyadmin`
   - Klik menu **Import**
   - Pilih file `database.sql` dari folder project
   - Klik tombol **Go / Kirim**
4. **Cek konfigurasi koneksi** di `config/koneksi.php` (default XAMPP: host `127.0.0.1`, user `root`, password kosong `""`).
5. **Buka aplikasi di browser:**
   - Katalog Publik: `http://localhost/ocong-ku-store/`
   - Halaman Login / Admin: `http://localhost/ocong-ku-store/login.php`

## Akun Admin Default

- **Email:** `admin@ocongkustore.id`
- **Password:** `password`

> Disarankan segera mengganti password admin atau membuat akun baru melalui halaman `register.php`.
