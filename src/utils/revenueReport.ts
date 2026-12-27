import * as XLSX from 'xlsx';
import type { Order } from '../types';

export interface RevenueBucket {
  key: string; // YYYY-MM-DD or YYYY-MM
  label: string;
  orderCount: number;
  itemsSold: number;
  revenue: number;
  verifiedRevenue: number;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatDateLabel(ymd: string): string {
  const [y, m, d] = ymd.split('-');
  const monthIdx = Number(m) - 1;
  if (!y || !d || monthIdx < 0 || monthIdx > 11) return ymd;
  return `${Number(d)} ${MONTH_NAMES[monthIdx].slice(0, 3)} ${y}`;
}

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-');
  const monthIdx = Number(m) - 1;
  if (!y || monthIdx < 0 || monthIdx > 11) return ym;
  return `${MONTH_NAMES[monthIdx]} ${y}`;
}

export function buildDailyRevenue(orders: Order[]): RevenueBucket[] {
  const map = new Map<string, RevenueBucket>();

  for (const order of orders) {
    if (order.status === 'Dibatalkan') continue;
    const key = (order.createdAt || '').slice(0, 10);
    if (!key) continue;

    const existing = map.get(key) ?? {
      key,
      label: formatDateLabel(key),
      orderCount: 0,
      itemsSold: 0,
      revenue: 0,
      verifiedRevenue: 0,
    };

    existing.orderCount += 1;
    existing.itemsSold += order.items.reduce((sum, item) => sum + item.qty, 0);
    existing.revenue += order.totalHarga;
    if (order.statusPembayaran === 'Terverifikasi') {
      existing.verifiedRevenue += order.totalHarga;
    }

    map.set(key, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
}

export function buildMonthlyRevenue(orders: Order[]): RevenueBucket[] {
  const map = new Map<string, RevenueBucket>();

  for (const order of orders) {
    if (order.status === 'Dibatalkan') continue;
    const key = (order.createdAt || '').slice(0, 7);
    if (!key) continue;

    const existing = map.get(key) ?? {
      key,
      label: formatMonthLabel(key),
      orderCount: 0,
      itemsSold: 0,
      revenue: 0,
      verifiedRevenue: 0,
    };

    existing.orderCount += 1;
    existing.itemsSold += order.items.reduce((sum, item) => sum + item.qty, 0);
    existing.revenue += order.totalHarga;
    if (order.statusPembayaran === 'Terverifikasi') {
      existing.verifiedRevenue += order.totalHarga;
    }

    map.set(key, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
}

export function exportRevenueToExcel(orders: Order[]): void {
  const daily = buildDailyRevenue(orders);
  const monthly = buildMonthlyRevenue(orders);

  const dailyRows = daily.map((row) => ({
    Tanggal: row.label,
    'Kode Tanggal': row.key,
    'Jumlah Pesanan': row.orderCount,
    'Item Terjual': row.itemsSold,
    'Pendapatan Terverifikasi (Rp)': row.verifiedRevenue,
    'Total Pendapatan (Rp)': row.revenue,
  }));

  const monthlyRows = monthly.map((row) => ({
    Bulan: row.label,
    'Kode Bulan': row.key,
    'Jumlah Pesanan': row.orderCount,
    'Item Terjual': row.itemsSold,
    'Pendapatan Terverifikasi (Rp)': row.verifiedRevenue,
    'Total Pendapatan (Rp)': row.revenue,
  }));

  const detailRows = orders.map((o) => ({
    'Kode Pesanan': o.kodePesanan,
    Tanggal: o.createdAt,
    Pembeli: o.namaPembeli,
    'No HP': o.noHp,
    Alamat: o.alamat,
    'Metode Bayar': o.channelPembayaran,
    'Status Bayar': o.statusPembayaran,
    'Status Pesanan': o.status,
    'Daftar Item': o.items
      .map((i) => `${i.nama} (${i.ukuran}) x${i.qty}`)
      .join(', '),
    'Total Harga (Rp)': o.totalHarga,
  }));

  const workbook = XLSX.utils.book_new();

  const dailySheet = XLSX.utils.json_to_sheet(dailyRows);
  dailySheet['!cols'] = [
    { wch: 16 },
    { wch: 14 },
    { wch: 15 },
    { wch: 14 },
    { wch: 28 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(workbook, dailySheet, 'Ringkasan Harian');

  const monthlySheet = XLSX.utils.json_to_sheet(monthlyRows);
  monthlySheet['!cols'] = [
    { wch: 18 },
    { wch: 14 },
    { wch: 15 },
    { wch: 14 },
    { wch: 28 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(workbook, monthlySheet, 'Ringkasan Bulanan');

  const detailSheet = XLSX.utils.json_to_sheet(detailRows);
  detailSheet['!cols'] = [
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 32 },
    { wch: 14 },
    { wch: 20 },
    { wch: 16 },
    { wch: 42 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(workbook, detailSheet, 'Detail Transaksi');

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `Laporan_Pendapatan_Ocong_Ku_Store_${stamp}.xlsx`);
}
