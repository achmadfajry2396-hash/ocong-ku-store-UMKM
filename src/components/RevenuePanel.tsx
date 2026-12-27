import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { Order } from '../types';
import { formatRupiah } from '../data/seedData';
import {
  buildDailyRevenue,
  buildMonthlyRevenue,
  exportRevenueToExcel,
} from '../utils/revenueReport';

interface RevenuePanelProps {
  orders: Order[];
}

export function RevenuePanel({ orders }: RevenuePanelProps) {
  const [period, setPeriod] = useState<'harian' | 'bulanan'>('harian');

  const dailyBuckets = useMemo(() => buildDailyRevenue(orders), [orders]);
  const monthlyBuckets = useMemo(() => buildMonthlyRevenue(orders), [orders]);

  const activeBuckets = period === 'harian' ? dailyBuckets : monthlyBuckets;
  const maxRevenue = useMemo(
    () => Math.max(1, ...activeBuckets.map((b) => b.revenue)),
    [activeBuckets]
  );

  const summary = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Dibatalkan');
    const latestDayKey = dailyBuckets[dailyBuckets.length - 1]?.key ?? '';
    const latestMonthKey = monthlyBuckets[monthlyBuckets.length - 1]?.key ?? '';

    const todayRevenue =
      dailyBuckets.find((d) => d.key === latestDayKey)?.revenue ?? 0;
    const monthRevenue =
      monthlyBuckets.find((m) => m.key === latestMonthKey)?.revenue ?? 0;
    const totalRevenue = activeOrders.reduce((s, o) => s + o.totalHarga, 0);
    const avgOrder =
      activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

    return {
      todayLabel: dailyBuckets[dailyBuckets.length - 1]?.label ?? 'Hari Ini',
      monthLabel: monthlyBuckets[monthlyBuckets.length - 1]?.label ?? 'Bulan Ini',
      todayRevenue,
      monthRevenue,
      totalOrders: activeOrders.length,
      avgOrder,
    };
  }, [orders, dailyBuckets, monthlyBuckets]);

  return (
    <div className="mt-8 space-y-8">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex border border-neutral-300 p-0.5 dark:border-neutral-700">
          <button
            type="button"
            onClick={() => setPeriod('harian')}
            className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              period === 'harian'
                ? 'bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                : 'text-neutral-600 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Harian
          </button>
          <button
            type="button"
            onClick={() => setPeriod('bulanan')}
            className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              period === 'bulanan'
                ? 'bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                : 'text-neutral-600 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Bulanan
          </button>
        </div>

        <button
          type="button"
          onClick={() => exportRevenueToExcel(orders)}
          className="inline-flex items-center gap-2 bg-[#0a0a0a] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Unduh Laporan Excel (.xlsx)
        </button>
      </div>

      {/* Period Summary KPIs */}
      <div className="grid grid-cols-2 gap-6 border-y border-neutral-200 py-6 dark:border-neutral-800 md:grid-cols-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
            Terakhir ({summary.todayLabel})
          </p>
          <p className="mt-2 text-xl font-semibold tabular-nums lg:text-2xl">
            {formatRupiah(summary.todayRevenue)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
            Bulan ({summary.monthLabel})
          </p>
          <p className="mt-2 text-xl font-semibold tabular-nums lg:text-2xl">
            {formatRupiah(summary.monthRevenue)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
            Transaksi Aktif
          </p>
          <p className="mt-2 text-xl font-semibold tabular-nums lg:text-2xl">
            {summary.totalOrders} pesanan
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
            Rata-rata Order
          </p>
          <p className="mt-2 text-xl font-semibold tabular-nums lg:text-2xl">
            {formatRupiah(summary.avgOrder)}
          </p>
        </div>
      </div>

      {/* Clean Minimalist Bar Chart */}
      <div className="border border-neutral-200 bg-[#fafaf8] p-6 dark:border-neutral-800 dark:bg-[#141416]">
        <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
          Grafik Pendapatan {period === 'harian' ? 'Harian' : 'Bulanan'}
        </p>

        {activeBuckets.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-500">
            Belum ada data transaksi untuk ditampilkan.
          </p>
        ) : (
          <div className="flex h-56 items-end gap-3 overflow-x-auto pb-2 sm:gap-6">
            {activeBuckets.map((bucket) => {
              const heightPct = Math.max(8, Math.round((bucket.revenue / maxRevenue) * 100));
              return (
                <div
                  key={bucket.key}
                  className="group flex min-w-[68px] flex-1 flex-col items-center justify-end gap-2 h-full"
                >
                  <span className="whitespace-nowrap text-[10px] font-medium tabular-nums text-neutral-600 dark:text-neutral-400">
                    {formatRupiah(bucket.revenue).replace('Rp', '').trim()}
                  </span>
                  <div className="relative flex w-full max-w-[56px] flex-1 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full bg-[#0a0a0a] transition-opacity duration-200 group-hover:opacity-75 dark:bg-[#f4f4f1]"
                      title={`${bucket.label}: ${formatRupiah(bucket.revenue)} (${bucket.orderCount} pesanan)`}
                    />
                  </div>
                  <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.06em] text-neutral-500 dark:text-neutral-400">
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Breakdown Table */}
      <div className="overflow-x-auto border-t border-neutral-200 dark:border-neutral-800">
        <table className="w-full min-w-[620px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-[0.1em] text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
              <th className="py-3.5 pr-4 font-semibold">
                {period === 'harian' ? 'Tanggal' : 'Bulan'}
              </th>
              <th className="py-3.5 pr-4 font-semibold">Pesanan</th>
              <th className="py-3.5 pr-4 font-semibold">Item Terjual</th>
              <th className="py-3.5 pr-4 font-semibold">Terverifikasi</th>
              <th className="py-3.5 text-right font-semibold">Total Pendapatan</th>
            </tr>
          </thead>
          <tbody>
            {[...activeBuckets].reverse().map((bucket) => (
              <tr
                key={bucket.key}
                className="border-b border-neutral-200 dark:border-neutral-800"
              >
                <td className="py-4 pr-4 font-medium">{bucket.label}</td>
                <td className="py-4 pr-4 tabular-nums">{bucket.orderCount}</td>
                <td className="py-4 pr-4 tabular-nums">{bucket.itemsSold}</td>
                <td className="py-4 pr-4 tabular-nums text-neutral-600 dark:text-neutral-400">
                  {formatRupiah(bucket.verifiedRevenue)}
                </td>
                <td className="py-4 text-right font-semibold tabular-nums">
                  {formatRupiah(bucket.revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
