export interface Category {
  id: number;
  nama: string;
  slug: string;
  deskripsi: string;
}

export interface Product {
  id: number;
  kategoriId: number;
  nama: string;
  slug: string;
  harga: number;
  stok: number;
  deskripsi: string;
  ukuran: string;
  material: string;
  gambar: string; // image path or compressed data URL
  imageFilter?: string; // optional CSS color-grade preset for studio colorways
  createdAt: string;
}

export interface CartItem {
  productId: number;
  nama: string;
  harga: number;
  ukuran: string;
  qty: number;
  gambar: string;
  imageFilter?: string;
}

export type OrderStatus = 'Menunggu' | 'Diproses' | 'Dikirim' | 'Selesai' | 'Dibatalkan';

export type PaymentMethod = 'qris' | 'ewallet' | 'bank_transfer';

export type PaymentStatus = 'Menunggu Pembayaran' | 'Menunggu Verifikasi' | 'Terverifikasi';

export interface OrderItem {
  productId: number;
  nama: string;
  harga: number;
  ukuran: string;
  qty: number;
  subtotal: number;
}

export interface Order {
  id: number;
  kodePesanan: string;
  namaPembeli: string;
  noHp: string;
  alamat: string;
  catatan: string;
  totalHarga: number;
  status: OrderStatus;
  metodePembayaran: PaymentMethod;
  channelPembayaran: string; // e.g. "QRIS", "DANA", "BCA"
  nomorTujuan: string;
  statusPembayaran: PaymentStatus;
  buktiBayar?: string;
  items: OrderItem[];
  createdAt: string;
}

export interface UserAccount {
  id: number;
  nama: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'pelanggan';
}

export interface PaymentChannel {
  id: string;
  label: string;
  accountNumber: string;
  accountName: string;
  note: string;
}

export type AppView = 'catalog' | 'admin' | 'about';
