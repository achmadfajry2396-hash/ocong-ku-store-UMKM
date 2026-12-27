import type { Category, Order, PaymentChannel, Product, UserAccount } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_ocong_editorial_1798401472645.jpg';
export const TOTE_IMAGE = '/src/assets/images/prod_tote_canvas_1798402598529.jpg';

const TEE_BLACK = '/src/assets/images/prod_kaos_boxy_1798401469585.jpg';
const TEE_COBALT = '/src/assets/images/prod_tee_cobalt_1798402891279.jpg';
const TEE_CORAL = '/src/assets/images/prod_tee_coral_1798402893980.jpg';
const JACKET_OLIVE = '/src/assets/images/prod_work_jacket_1798401470654.jpg';
const HOODIE_ASH = '/src/assets/images/prod_hoodie_heavy_1798401472858.jpg';
const BEANIE_BLACK = '/src/assets/images/prod_beanie_knit_1798401472966.jpg';
const DENIM_INDIGO = '/src/assets/images/prod_denim_wide_1798401472724.jpg';
const DENIM_SHORT_BLUE = '/src/assets/images/prod_denim_shorts_blue_1798402895086.jpg';
const BAG_BACKPACK_OLIVE = '/src/assets/images/prod_bag_backpack_olive_1798402893848.jpg';
const BAG_POUCH_BLACK = '/src/assets/images/prod_bag_pouch_black_1798402894700.jpg';
const BAG_CROSSBODY_KHAKI = '/src/assets/images/prod_bag_crossbody_khaki_1798402894795.jpg';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 1,
    nama: 'Kaos',
    slug: 'kaos',
    deskripsi: 'Kaos heavyweight potongan boxy dengan katun lokal 240gsm.',
  },
  {
    id: 2,
    nama: 'Outerwear',
    slug: 'outerwear',
    deskripsi: 'Jaket kerja kanvas dan lapisan luar tahan pakai.',
  },
  {
    id: 3,
    nama: 'Hoodie',
    slug: 'hoodie',
    deskripsi: 'Hoodie fleece tebal berpotongan santai untuk aktivitas harian.',
  },
  {
    id: 4,
    nama: 'Topi & Beanie',
    slug: 'topi-beanie',
    deskripsi: 'Rajutan beanie dan penutup kepala minimalis.',
  },
  {
    id: 5,
    nama: 'Celana',
    slug: 'celana',
    deskripsi: 'Denim selvedge raw indigo, straight fit, dan denim short.',
  },
  {
    id: 6,
    nama: 'Aksesoris',
    slug: 'aksesoris',
    deskripsi: 'Tas kanvas harian, backpack, side pouch, dan crossbody.',
  },
];

export const SEED_PRODUCTS: Product[] = [
  // KAOS (6 varian warna)
  {
    id: 1,
    kategoriId: 1,
    nama: 'Boxy Tee Washed Black',
    slug: 'boxy-tee-washed-black',
    harga: 185000,
    stok: 24,
    ukuran: 'S, M, L, XL',
    material: '100% Cotton Combed 240gsm, Pigment Washed',
    deskripsi:
      'Kaos potongan boxy dengan kerah rib tebal dan efek washed hitam arang yang lembut dipakai seharian.',
    gambar: TEE_BLACK,
    createdAt: '2026-12-20',
  },
  {
    id: 2,
    kategoriId: 1,
    nama: 'Boxy Tee Cobalt Blue',
    slug: 'boxy-tee-cobalt-blue',
    harga: 185000,
    stok: 20,
    ukuran: 'S, M, L, XL',
    material: '100% Cotton Combed 240gsm',
    deskripsi:
      'Siluet boxy modern dalam warna biru cobalt cerah yang tahan luntur dan mudah dipadukan dengan denim.',
    gambar: TEE_COBALT,
    createdAt: '2026-12-21',
  },
  {
    id: 3,
    kategoriId: 1,
    nama: 'Boxy Tee Coral Red',
    slug: 'boxy-tee-coral-red',
    harga: 185000,
    stok: 19,
    ukuran: 'S, M, L, XL',
    material: '100% Cotton Combed 240gsm, Garment Dyed',
    deskripsi:
      'Kaos heavyweight dengan pewarnaan garment-dyed coral red hangat untuk tampilan santai yang menonjol.',
    gambar: TEE_CORAL,
    createdAt: '2026-12-21',
  },
  {
    id: 4,
    kategoriId: 1,
    nama: 'Boxy Tee Slate Purple',
    slug: 'boxy-tee-slate-purple',
    harga: 185000,
    stok: 16,
    ukuran: 'S, M, L, XL',
    material: '100% Cotton Combed 240gsm, Pigment Washed',
    deskripsi:
      'Warna ungu slate lembut dengan potongan bahu turun dan kerah double-stitch tahan lama.',
    gambar: TEE_COBALT,
    imageFilter: 'hue-rotate(36deg) saturate(0.58)',
    createdAt: '2026-12-22',
  },
  {
    id: 5,
    kategoriId: 1,
    nama: 'Boxy Tee Sage Olive',
    slug: 'boxy-tee-sage-olive',
    harga: 185000,
    stok: 22,
    ukuran: 'S, M, L, XL',
    material: '100% Cotton Combed 240gsm',
    deskripsi:
      'Kaos harian warna sage olive kalem dengan handfeel lembut dan potongan boxy seimbang.',
    gambar: TEE_CORAL,
    imageFilter: 'hue-rotate(64deg) saturate(0.45)',
    createdAt: '2026-12-22',
  },
  {
    id: 6,
    kategoriId: 1,
    nama: 'Boxy Tee Powder Blue',
    slug: 'boxy-tee-powder-blue',
    harga: 185000,
    stok: 15,
    ukuran: 'S, M, L, XL',
    material: '100% Cotton Combed 240gsm',
    deskripsi:
      'Varian biru muda washed yang adem dan ringan secara visual untuk paduan streetwear harian.',
    gambar: TEE_COBALT,
    imageFilter: 'hue-rotate(-14deg) saturate(0.42)',
    createdAt: '2026-12-23',
  },

  // AKSESORIS / TAS (5 produk)
  {
    id: 7,
    kategoriId: 6,
    nama: 'Side Pouch Canvas Black',
    slug: 'side-pouch-canvas-black',
    harga: 195000,
    stok: 21,
    ukuran: 'All Size (22 × 15 × 6 cm)',
    material: 'Heavy Duck Canvas 14oz, YKK Zipper',
    deskripsi:
      'Tas selempang ringkas berbahan kanvas hitam pekat dengan tali webbing yang dapat dilepas dan diatur.',
    gambar: BAG_POUCH_BLACK,
    createdAt: '2026-12-23',
  },
  {
    id: 8,
    kategoriId: 6,
    nama: 'Needle Backpack Olive',
    slug: 'needle-backpack-olive',
    harga: 345000,
    stok: 12,
    ukuran: 'All Size (18 Liter)',
    material: 'Textured Heavy Cotton Canvas 16oz',
    deskripsi:
      'Ransel kanvas bertekstur tebal dengan kompartemen laptop 14 inci, saku depan resleting, dan D-ring logam.',
    gambar: BAG_BACKPACK_OLIVE,
    createdAt: '2026-12-23',
  },
  {
    id: 9,
    kategoriId: 6,
    nama: 'Crossbody Tote Khaki',
    slug: 'crossbody-tote-khaki',
    harga: 225000,
    stok: 17,
    ukuran: 'All Size (30 × 34 × 10 cm)',
    material: 'Heavy Cotton Canvas 14oz',
    deskripsi:
      'Tas tote vertikal serbaguna warna khaki taupe dengan pegangan tangan pendek dan tali selempang panjang.',
    gambar: BAG_CROSSBODY_KHAKI,
    createdAt: '2026-12-24',
  },
  {
    id: 10,
    kategoriId: 6,
    nama: 'Crossbody Tote Stone Olive',
    slug: 'crossbody-tote-stone-olive',
    harga: 225000,
    stok: 14,
    ukuran: 'All Size (30 × 34 × 10 cm)',
    material: 'Heavy Cotton Canvas 14oz',
    deskripsi:
      'Edisi warna stone olive dari crossbody tote vertikal dengan jahitan silang penguat di setiap tali.',
    gambar: BAG_CROSSBODY_KHAKI,
    imageFilter: 'hue-rotate(34deg) saturate(0.95)',
    createdAt: '2026-12-24',
  },
  {
    id: 11,
    kategoriId: 6,
    nama: 'Utility Canvas Tote Natural',
    slug: 'utility-canvas-tote-natural',
    harga: 145000,
    stok: 27,
    ukuran: 'All Size (38 × 42 cm)',
    material: 'Unbleached Heavy Duck Canvas 14oz',
    deskripsi:
      'Tas jinjing kanvas tebal tanpa pemutih dengan tali bahu ganda dan saku depan fungsional untuk kebutuhan harian.',
    gambar: TOTE_IMAGE,
    createdAt: '2026-12-24',
  },

  // CELANA / DENIM (4 produk)
  {
    id: 12,
    kategoriId: 5,
    nama: 'Wide Selvedge Denim Indigo',
    slug: 'wide-selvedge-denim-indigo',
    harga: 520000,
    stok: 9,
    ukuran: '28, 30, 32, 34',
    material: '14oz Raw Indigo Selvedge Denim',
    deskripsi:
      'Celana jeans potongan longgar dengan jahitan kontras tembaga dan detail selvedge rapi di bagian lipatan kaki.',
    gambar: DENIM_INDIGO,
    createdAt: '2026-12-25',
  },
  {
    id: 13,
    kategoriId: 5,
    nama: 'Straight Jean Washed Black',
    slug: 'straight-jean-washed-black',
    harga: 495000,
    stok: 13,
    ukuran: '28, 30, 32, 34',
    material: '13.5oz Cotton Twill Denim',
    deskripsi:
      'Jeans potongan lurus klasik warna hitam washed yang serasi dipakai bersama kaos boxy maupun jaket kanvas.',
    gambar: DENIM_INDIGO,
    imageFilter: 'grayscale(0.95)',
    createdAt: '2026-12-25',
  },
  {
    id: 14,
    kategoriId: 5,
    nama: 'Wide Denim Short Vintage Blue',
    slug: 'wide-denim-short-vintage-blue',
    harga: 365000,
    stok: 16,
    ukuran: '28, 30, 32, 34',
    material: '12.5oz Washed Cotton Denim',
    deskripsi:
      'Celana pendek denim potongan lebar (jorts) dengan efek vintage wash medium blue dan ujung kaki raw cut halus.',
    gambar: DENIM_SHORT_BLUE,
    createdAt: '2026-12-26',
  },
  {
    id: 15,
    kategoriId: 5,
    nama: 'Wide Denim Short Charcoal Raw',
    slug: 'wide-denim-short-charcoal-raw',
    harga: 365000,
    stok: 14,
    ukuran: '28, 30, 32, 34',
    material: '13oz Raw Cotton Denim',
    deskripsi:
      'Versi charcoal raw dari wide denim short dengan potongan longgar selutut untuk kenyamanan sepanjang hari.',
    gambar: DENIM_SHORT_BLUE,
    imageFilter: 'grayscale(0.92)',
    createdAt: '2026-12-26',
  },

  // OUTERWEAR, HOODIE & BEANIE (5 produk)
  {
    id: 16,
    kategoriId: 2,
    nama: 'Canvas Work Jacket Olive',
    slug: 'canvas-work-jacket-olive',
    harga: 465000,
    stok: 11,
    ukuran: 'M, L, XL',
    material: 'Heavy Cotton Canvas 12oz, Corduroy Collar',
    deskripsi:
      'Jaket kerja resleting depan dengan kerah korduroi cokelat tua, saku tempel lapang, dan jahitan ganda kokoh.',
    gambar: JACKET_OLIVE,
    createdAt: '2026-12-26',
  },
  {
    id: 17,
    kategoriId: 2,
    nama: 'Canvas Work Jacket Charcoal',
    slug: 'canvas-work-jacket-charcoal',
    harga: 465000,
    stok: 10,
    ukuran: 'M, L, XL',
    material: 'Heavy Cotton Canvas 12oz, Corduroy Collar',
    deskripsi:
      'Jaket kerja kanvas warna abu arang netral dengan detail kerah korduroi dan resleting besi anti karat.',
    gambar: JACKET_OLIVE,
    imageFilter: 'grayscale(0.92)',
    createdAt: '2026-12-26',
  },
  {
    id: 18,
    kategoriId: 3,
    nama: 'Heavyweight Hoodie Ash Grey',
    slug: 'heavyweight-hoodie-ash-grey',
    harga: 385000,
    stok: 18,
    ukuran: 'S, M, L, XL',
    material: 'Cotton Fleece 380gsm, Double-Lined Hood',
    deskripsi:
      'Hoodie pullover berbahan fleece tebal yang jatuh rapi dengan tudung berlapis ganda dan kantong kanguru luas.',
    gambar: HOODIE_ASH,
    createdAt: '2026-12-27',
  },
  {
    id: 19,
    kategoriId: 6,
    nama: 'Needle Backpack Slate Navy',
    slug: 'needle-backpack-slate-navy',
    harga: 345000,
    stok: 9,
    ukuran: 'All Size (18 Liter)',
    material: 'Textured Heavy Cotton Canvas 16oz',
    deskripsi:
      'Ransel harian edisi slate navy dengan strap bahu empuk dan kompartemen depan cepat akses.',
    gambar: BAG_BACKPACK_OLIVE,
    imageFilter: 'hue-rotate(155deg) saturate(0.75)',
    createdAt: '2026-12-27',
  },
  {
    id: 20,
    kategoriId: 4,
    nama: 'Ribbed Knit Beanie Charcoal',
    slug: 'ribbed-knit-beanie-charcoal',
    harga: 125000,
    stok: 32,
    ukuran: 'All Size',
    material: 'Soft Merino Blend Ribbed Knit',
    deskripsi:
      'Beanie rajut rib chunky dengan lipatan manset pas kepala. Nyaman dipakai di cuaca sejuk maupun aktivitas malam.',
    gambar: BEANIE_BLACK,
    createdAt: '2026-12-27',
  },
];

export const EWALLET_CHANNELS: PaymentChannel[] = [
  {
    id: 'dana',
    label: 'DANA',
    accountNumber: '0812-8890-4411',
    accountName: 'Ocong Ku Store',
    note: 'Transfer instan bebas biaya admin sesama DANA.',
  },
  {
    id: 'gopay',
    label: 'GoPay',
    accountNumber: '0812-8890-4411',
    accountName: 'Ocong Ku Store',
    note: 'Buka aplikasi Gojek/GoPay lalu kirim sesuai nominal tepat.',
  },
  {
    id: 'ovo',
    label: 'OVO',
    accountNumber: '0812-8890-4411',
    accountName: 'Ocong Ku Store',
    note: 'Transfer ke nomor OVO resmi Ocong Ku Store.',
  },
  {
    id: 'shopeepay',
    label: 'ShopeePay',
    accountNumber: '0812-8890-4411',
    accountName: 'Ocong Ku Store',
    note: 'Pastikan nama penerima tampil Ocong Ku Store.',
  },
];

export const BANK_CHANNELS: PaymentChannel[] = [
  {
    id: 'bca',
    label: 'BCA',
    accountNumber: '5271-8840-9122',
    accountName: 'PT Ocong Ku Store',
    note: 'Verifikasi cepat melalui m-BCA atau KlikBCA.',
  },
  {
    id: 'mandiri',
    label: 'Mandiri',
    accountNumber: '1240-0098-4511-2',
    accountName: 'PT Ocong Ku Store',
    note: 'Transfer via Livin’ by Mandiri atau ATM.',
  },
  {
    id: 'bri',
    label: 'BRI',
    accountNumber: '0341-0102-8894-509',
    accountName: 'Ocong Ku Store',
    note: 'Transfer melalui BRImo atau ATM bersama.',
  },
  {
    id: 'bni',
    label: 'BNI',
    accountNumber: '0891-4420-7715',
    accountName: 'Ocong Ku Store',
    note: 'Transfer via Wondr / BNI Mobile Banking.',
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 1,
    kodePesanan: 'OKS-20261227-01',
    namaPembeli: 'Raka Pratama',
    noHp: '081345678901',
    alamat: 'Jl. Kemang Raya No. 12, Jakarta Selatan',
    catatan: 'Packing rapi ya.',
    totalHarga: 550000,
    status: 'Selesai',
    metodePembayaran: 'qris',
    channelPembayaran: 'QRIS',
    nomorTujuan: 'ID1026889044112',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 1, nama: 'Boxy Tee Washed Black', harga: 185000, ukuran: 'L', qty: 1, subtotal: 185000 },
      { productId: 14, nama: 'Wide Denim Short Vintage Blue', harga: 365000, ukuran: '32', qty: 1, subtotal: 365000 },
    ],
    createdAt: '2026-12-27 10:15',
  },
  {
    id: 2,
    kodePesanan: 'OKS-20261227-02',
    namaPembeli: 'Dina Lestari',
    noHp: '085712345678',
    alamat: 'Jl. Braga No. 88, Bandung',
    catatan: '',
    totalHarga: 420000,
    status: 'Diproses',
    metodePembayaran: 'ewallet',
    channelPembayaran: 'DANA',
    nomorTujuan: '0812-8890-4411',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 7, nama: 'Side Pouch Canvas Black', harga: 195000, ukuran: 'All Size', qty: 1, subtotal: 195000 },
      { productId: 9, nama: 'Crossbody Tote Khaki', harga: 225000, ukuran: 'All Size', qty: 1, subtotal: 225000 },
    ],
    createdAt: '2026-12-27 11:40',
  },
  {
    id: 3,
    kodePesanan: 'OKS-20261226-03',
    namaPembeli: 'Siti Rahma',
    noHp: '085698765432',
    alamat: 'Jl. Dago Asri No. 42, Bandung',
    catatan: 'Mohon dicek kembali resletingnya.',
    totalHarga: 465000,
    status: 'Menunggu',
    metodePembayaran: 'bank_transfer',
    channelPembayaran: 'BCA',
    nomorTujuan: '5271-8840-9122',
    statusPembayaran: 'Menunggu Verifikasi',
    items: [
      { productId: 16, nama: 'Canvas Work Jacket Olive', harga: 465000, ukuran: 'M', qty: 1, subtotal: 465000 },
    ],
    createdAt: '2026-12-26 09:45',
  },
  {
    id: 4,
    kodePesanan: 'OKS-20261224-04',
    namaPembeli: 'Budi Santoso',
    noHp: '081234567890',
    alamat: 'Jl. Tebet Barat Dalam No. 18, Jakarta Selatan',
    catatan: 'Kirim sore hari bila memungkinkan.',
    totalHarga: 570000,
    status: 'Selesai',
    metodePembayaran: 'qris',
    channelPembayaran: 'QRIS',
    nomorTujuan: 'ID1026889044112',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 1, nama: 'Boxy Tee Washed Black', harga: 185000, ukuran: 'L', qty: 1, subtotal: 185000 },
      { productId: 18, nama: 'Heavyweight Hoodie Ash Grey', harga: 385000, ukuran: 'L', qty: 1, subtotal: 385000 },
    ],
    createdAt: '2026-12-24 14:20',
  },
  {
    id: 5,
    kodePesanan: 'OKS-20261222-05',
    namaPembeli: 'Fajar Nugroho',
    noHp: '081987654321',
    alamat: 'Jl. Malioboro No. 55, Yogyakarta',
    catatan: '',
    totalHarga: 865000,
    status: 'Selesai',
    metodePembayaran: 'bank_transfer',
    channelPembayaran: 'Mandiri',
    nomorTujuan: '1240-0098-4511-2',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 12, nama: 'Wide Selvedge Denim Indigo', harga: 520000, ukuran: '32', qty: 1, subtotal: 520000 },
      { productId: 8, nama: 'Needle Backpack Olive', harga: 345000, ukuran: 'All Size', qty: 1, subtotal: 345000 },
    ],
    createdAt: '2026-12-22 16:05',
  },
  {
    id: 6,
    kodePesanan: 'OKS-20261218-06',
    namaPembeli: 'Nadia Putri',
    noHp: '082133445566',
    alamat: 'Jl. Diponegoro No. 7, Surabaya',
    catatan: '',
    totalHarga: 495000,
    status: 'Selesai',
    metodePembayaran: 'ewallet',
    channelPembayaran: 'GoPay',
    nomorTujuan: '0812-8890-4411',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 13, nama: 'Straight Jean Washed Black', harga: 495000, ukuran: '30', qty: 1, subtotal: 495000 },
    ],
    createdAt: '2026-12-18 13:10',
  },
  {
    id: 7,
    kodePesanan: 'OKS-20261128-07',
    namaPembeli: 'Bagas Wijaya',
    noHp: '081222334455',
    alamat: 'Jl. Sudirman No. 101, Semarang',
    catatan: '',
    totalHarga: 695000,
    status: 'Selesai',
    metodePembayaran: 'bank_transfer',
    channelPembayaran: 'BRI',
    nomorTujuan: '0341-0102-8894-509',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 2, nama: 'Boxy Tee Cobalt Blue', harga: 185000, ukuran: 'XL', qty: 1, subtotal: 185000 },
      { productId: 18, nama: 'Heavyweight Hoodie Ash Grey', harga: 385000, ukuran: 'XL', qty: 1, subtotal: 385000 },
      { productId: 20, nama: 'Ribbed Knit Beanie Charcoal', harga: 125000, ukuran: 'All Size', qty: 1, subtotal: 125000 },
    ],
    createdAt: '2026-11-28 15:40',
  },
  {
    id: 8,
    kodePesanan: 'OKS-20261115-08',
    namaPembeli: 'Alya Kusuma',
    noHp: '085266778899',
    alamat: 'Jl. Pemuda No. 23, Medan',
    catatan: '',
    totalHarga: 515000,
    status: 'Selesai',
    metodePembayaran: 'qris',
    channelPembayaran: 'QRIS',
    nomorTujuan: 'ID1026889044112',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 3, nama: 'Boxy Tee Coral Red', harga: 185000, ukuran: 'M', qty: 2, subtotal: 370000 },
      { productId: 11, nama: 'Utility Canvas Tote Natural', harga: 145000, ukuran: 'All Size', qty: 1, subtotal: 145000 },
    ],
    createdAt: '2026-11-15 11:25',
  },
  {
    id: 9,
    kodePesanan: 'OKS-20261020-09',
    namaPembeli: 'Rizky Hidayat',
    noHp: '081788990011',
    alamat: 'Jl. Ahmad Yani No. 14, Makassar',
    catatan: '',
    totalHarga: 985000,
    status: 'Selesai',
    metodePembayaran: 'bank_transfer',
    channelPembayaran: 'BNI',
    nomorTujuan: '0891-4420-7715',
    statusPembayaran: 'Terverifikasi',
    items: [
      { productId: 12, nama: 'Wide Selvedge Denim Indigo', harga: 520000, ukuran: '34', qty: 1, subtotal: 520000 },
      { productId: 16, nama: 'Canvas Work Jacket Olive', harga: 465000, ukuran: 'L', qty: 1, subtotal: 465000 },
    ],
    createdAt: '2026-10-20 17:00',
  },
];

export function demoHashPassword(plain: string): string {
  let hash = 5381;
  for (let i = 0; i < plain.length; i++) {
    hash = (hash * 33) ^ plain.charCodeAt(i);
  }
  return `demo_${(hash >>> 0).toString(16)}`;
}

export const SEED_USERS: UserAccount[] = [
  {
    id: 1,
    nama: 'Admin Ocong Ku',
    email: 'admin@ocongkustore.id',
    passwordHash: demoHashPassword('admin123'),
    role: 'admin',
  },
];

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function compressImageFile(file: File, maxWidth = 900, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
