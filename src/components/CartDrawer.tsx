import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  X,
  Minus,
  Plus,
  Check,
  Copy,
  QrCode,
  Wallet,
  Building2,
  Upload,
} from 'lucide-react';
import type { CartItem, Order, PaymentMethod } from '../types';
import {
  BANK_CHANNELS,
  EWALLET_CHANNELS,
  compressImageFile,
  formatRupiah,
} from '../data/seedData';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: number, ukuran: string, delta: number) => void;
  onRemoveItem: (productId: number, ukuran: string) => void;
  onPlaceOrder: (info: {
    namaPembeli: string;
    noHp: string;
    alamat: string;
    catatan: string;
    metodePembayaran: PaymentMethod;
    channelPembayaran: string;
    nomorTujuan: string;
  }) => Order;
  onUploadPaymentProof: (orderId: number, proofDataUrl: string) => void;
}

const QRIS_NMID = 'ID1026889044112';

/**
 * Crisp deterministic QR matrix preview seeded by order code/total.
 */
function QrisMatrix({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => false)
    );

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        hash ^= r * 31 + c * 17;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = ((hash >>> 0) & 3) !== 0 && ((hash >>> 2) & 1) === 1;
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="mx-auto w-[184px] border border-neutral-200 bg-white p-3 text-[#0a0a0a]">
      <div className="mb-2 flex items-center justify-between border-b border-neutral-200 pb-1.5 text-[9px] font-bold uppercase tracking-[0.14em]">
        <span>QRIS</span>
        <span className="text-neutral-500">GPN</span>
      </div>
      <svg viewBox="0 0 21 21" className="h-[158px] w-[158px]" shapeRendering="crispEdges">
        <rect width="21" height="21" fill="#ffffff" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0a0a0a" />
            ) : null
          )
        )}
      </svg>
      <div className="mt-2 border-t border-neutral-200 pt-1.5 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a]">
          Ocong Ku Store
        </p>
        <p className="font-mono text-[9px] text-neutral-500">NMID: {QRIS_NMID}</p>
      </div>
    </div>
  );
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onUploadPaymentProof,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'done'>('bag');
  const [namaPembeli, setNamaPembeli] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [catatan, setCatatan] = useState('');

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [selectedEwalletId, setSelectedEwalletId] = useState(EWALLET_CHANNELS[0].id);
  const [selectedBankId, setSelectedBankId] = useState(BANK_CHANNELS[0].id);
  const [copiedKey, setCopiedKey] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [proofPreview, setProofPreview] = useState('');
  const [proofError, setProofError] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const freeShippingThreshold = 300000;
  const remainingForFreeShip = Math.max(0, freeShippingThreshold - subtotal);
  const shipProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const ongkir = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 20000;
  const total = subtotal + ongkir;

  const activeEwallet =
    EWALLET_CHANNELS.find((w) => w.id === selectedEwalletId) ?? EWALLET_CHANNELS[0];
  const activeBank =
    BANK_CHANNELS.find((b) => b.id === selectedBankId) ?? BANK_CHANNELS[0];

  const handleClose = () => {
    setStep('bag');
    setProofError('');
    onClose();
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? '' : curr)), 1600);
    } catch {
      setCopiedKey('');
    }
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    let channelPembayaran = 'QRIS';
    let nomorTujuan = QRIS_NMID;

    if (paymentMethod === 'ewallet') {
      channelPembayaran = activeEwallet.label;
      nomorTujuan = activeEwallet.accountNumber;
    } else if (paymentMethod === 'bank_transfer') {
      channelPembayaran = activeBank.label;
      nomorTujuan = activeBank.accountNumber;
    }

    const created = onPlaceOrder({
      namaPembeli: namaPembeli.trim(),
      noHp: noHp.trim(),
      alamat: alamat.trim(),
      catatan: catatan.trim(),
      metodePembayaran: paymentMethod,
      channelPembayaran,
      nomorTujuan,
    });
    setConfirmedOrder(created);
    setProofPreview('');
    setProofError('');
    setNamaPembeli('');
    setNoHp('');
    setAlamat('');
    setCatatan('');
    setStep('done');
  };

  const handleProofUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setProofError('');
    if (!file || !confirmedOrder) return;

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      setProofError('Format file harus JPG, JPEG, PNG, atau WEBP.');
      e.target.value = '';
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setProofError('Ukuran bukti transfer maksimal 3 MB.');
      e.target.value = '';
      return;
    }

    try {
      const compressed = await compressImageFile(file, 800, 0.8);
      setProofPreview(compressed);
      onUploadPaymentProof(confirmedOrder.id, compressed);
      setConfirmedOrder({
        ...confirmedOrder,
        buktiBayar: compressed,
        statusPembayaran: 'Menunggu Verifikasi',
      });
    } catch {
      setProofError('Gagal memproses file gambar.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#0a0a0a] shadow-2xl dark:border-l dark:border-neutral-800 dark:bg-[#141416] dark:text-[#f4f4f1]"
        aria-label="Tas Belanja"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5 dark:border-neutral-800">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em]">
            {step === 'bag' && `Tas Belanja (${items.reduce((s, i) => s + i.qty, 0)})`}
            {step === 'checkout' && 'Pengiriman & Pembayaran'}
            {step === 'done' && 'Instruksi Pembayaran'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup tas belanja"
            className="flex h-9 w-9 items-center justify-center text-neutral-600 transition-colors hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'bag' && (
            <>
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-20 text-center">
                  <p className="text-sm text-neutral-500">Tas belanja Anda masih kosong.</p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-5 border border-[#0a0a0a] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
                  >
                    Jelajahi Katalog
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Shipping Bar */}
                  <div className="mb-5 border border-neutral-200 bg-[#fafaf8] p-3.5 dark:border-neutral-800 dark:bg-[#0e0e0f]">
                    <p className="text-xs text-neutral-700 dark:text-neutral-300">
                      {remainingForFreeShip === 0 ? (
                        <strong>Selamat, Anda mendapat gratis ongkir.</strong>
                      ) : (
                        <>
                          Tambah{' '}
                          <strong className="tabular-nums">
                            {formatRupiah(remainingForFreeShip)}
                          </strong>{' '}
                          lagi untuk gratis ongkir.
                        </>
                      )}
                    </p>
                    <div className="mt-2.5 h-1 w-full bg-neutral-200 dark:bg-neutral-800">
                      <div
                        className="h-full bg-[#0a0a0a] transition-all duration-300 dark:bg-[#f4f4f1]"
                        style={{ width: `${shipProgress}%` }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {items.map((item) => (
                      <div
                        key={`${item.productId}-${item.ukuran}`}
                        className="flex gap-4 py-4 first:pt-0"
                      >
                        <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#f4f4f2]">
                          <ProductVisual
                            src={item.gambar}
                            alt={item.nama}
                            filter={item.imageFilter}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium leading-snug">{item.nama}</p>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.productId, item.ukuran)}
                                className="text-[11px] uppercase tracking-[0.06em] text-neutral-400 hover:text-[#0a0a0a] cursor-pointer"
                              >
                                Hapus
                              </button>
                            </div>
                            <p className="mt-1 text-xs text-neutral-500">Ukuran {item.ukuran}</p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-neutral-300">
                              <button
                                type="button"
                                aria-label="Kurangi jumlah"
                                onClick={() => onUpdateQty(item.productId, item.ukuran, -1)}
                                className="px-2.5 py-1.5 hover:bg-neutral-100 cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center text-xs tabular-nums">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                aria-label="Tambah jumlah"
                                onClick={() => onUpdateQty(item.productId, item.ukuran, 1)}
                                className="px-2.5 py-1.5 hover:bg-neutral-100 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <p className="text-sm font-medium tabular-nums">
                              {formatRupiah(item.harga * item.qty)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
              {/* Data Penerima */}
              <div className="space-y-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                  1. Data Pengiriman
                </p>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={namaPembeli}
                    onChange={(e) => setNamaPembeli(e.target.value)}
                    placeholder="Nama penerima"
                    className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="tel"
                    required
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                    Alamat Lengkap
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Jalan, nomor rumah, kecamatan, kota, kode pos"
                    className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Misal: kirim sore hari"
                    className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                  />
                </div>
              </div>

              {/* Metode Pembayaran */}
              <div className="border-t border-neutral-200 pt-5">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                  2. Metode Pembayaran
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'qris', label: 'QRIS', icon: QrCode },
                      { id: 'ewallet', label: 'E-Wallet', icon: Wallet },
                      { id: 'bank_transfer', label: 'Transfer Bank', icon: Building2 },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => {
                    const active = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className={`flex flex-col items-center justify-center gap-1.5 border px-2 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-[#f4f4f1] dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                            : 'border-neutral-300 bg-white text-neutral-700 hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-neutral-300 dark:hover:border-[#f4f4f1]'
                        }`}
                      >
                        <Icon className="h-4 w-4 stroke-[1.75]" />
                        <span className="whitespace-nowrap">{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Panel QRIS */}
                {paymentMethod === 'qris' && (
                  <div className="mt-4 border border-neutral-200 bg-[#fafaf8] p-4 text-center dark:border-neutral-800 dark:bg-[#0e0e0f]">
                    <QrisMatrix seed={`OCONG-${total}-${items.length}`} />
                    <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                      Pindai kode QRIS di atas dengan BCA Mobile, Livin’, BRImo, GoPay, DANA, OVO, atau ShopeePay.
                    </p>
                  </div>
                )}

                {/* Panel E-Wallet */}
                {paymentMethod === 'ewallet' && (
                  <div className="mt-4 space-y-3 border border-neutral-200 bg-[#fafaf8] p-4 dark:border-neutral-800 dark:bg-[#0e0e0f]">
                    <div className="grid grid-cols-2 gap-2">
                      {EWALLET_CHANNELS.map((wallet) => (
                        <button
                          key={wallet.id}
                          type="button"
                          onClick={() => setSelectedEwalletId(wallet.id)}
                          className={`border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            selectedEwalletId === wallet.id
                              ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-[#f4f4f1] dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                              : 'border-neutral-300 bg-white text-[#0a0a0a] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1]'
                          }`}
                        >
                          {wallet.label}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                        Nomor {activeEwallet.label} ({activeEwallet.accountName})
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-medium tabular-nums">
                          {activeEwallet.accountNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              'ewallet',
                              activeEwallet.accountNumber.replace(/[^0-9]/g, '')
                            )
                          }
                          className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1] cursor-pointer"
                        >
                          {copiedKey === 'ewallet' ? (
                            <>
                              <Check className="h-3 w-3" /> Disalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Salin
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                        {activeEwallet.note}
                      </p>
                    </div>
                  </div>
                )}

                {/* Panel Transfer Bank */}
                {paymentMethod === 'bank_transfer' && (
                  <div className="mt-4 space-y-3 border border-neutral-200 bg-[#fafaf8] p-4 dark:border-neutral-800 dark:bg-[#0e0e0f]">
                    <div className="grid grid-cols-2 gap-2">
                      {BANK_CHANNELS.map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBankId(bank.id)}
                          className={`border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            selectedBankId === bank.id
                              ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-[#f4f4f1] dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                              : 'border-neutral-300 bg-white text-[#0a0a0a] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1]'
                          }`}
                        >
                          {bank.label}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                        Rekening {activeBank.label} a.n. {activeBank.accountName}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-medium tabular-nums">
                          {activeBank.accountNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              'bank',
                              activeBank.accountNumber.replace(/[^0-9]/g, '')
                            )
                          }
                          className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1] cursor-pointer"
                        >
                          {copiedKey === 'bank' ? (
                            <>
                              <Check className="h-3 w-3" /> Disalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Salin
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                        {activeBank.note}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}

          {step === 'done' && confirmedOrder && (
            <div className="space-y-5 py-2">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]">
                  <Check className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    Pesanan {confirmedOrder.kodePesanan} Dibuat
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
                    Selesaikan pembayaran melalui{' '}
                    <strong>{confirmedOrder.channelPembayaran}</strong> agar pesanan segera diproses.
                  </p>
                </div>
              </div>

              {/* Dynamic Payment Box */}
              <div className="border border-neutral-200 bg-[#fafaf8] p-4 dark:border-neutral-800 dark:bg-[#0e0e0f]">
                <div className="flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                    Total Bayar
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold tabular-nums">
                      {formatRupiah(confirmedOrder.totalHarga)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('total', String(confirmedOrder.totalHarga))
                      }
                      className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#0a0a0a] dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1] cursor-pointer"
                    >
                      {copiedKey === 'total' ? 'Disalin' : 'Salin'}
                    </button>
                  </div>
                </div>

                {confirmedOrder.metodePembayaran === 'qris' ? (
                  <div className="mt-4">
                    <QrisMatrix seed={confirmedOrder.kodePesanan} />
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                        {confirmedOrder.channelPembayaran}
                      </p>
                      <p className="font-mono text-sm font-medium tabular-nums">
                        {confirmedOrder.nomorTujuan}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'dest',
                          confirmedOrder.nomorTujuan.replace(/[^0-9]/g, '')
                        )
                      }
                      className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a] dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1] cursor-pointer"
                    >
                      {copiedKey === 'dest' ? 'Disalin' : 'Salin'}
                    </button>
                  </div>
                )}
              </div>

              {/* Upload Bukti Pembayaran */}
              <div className="border border-neutral-200 p-4 dark:border-neutral-800">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em]">
                  Upload Bukti Pembayaran
                </p>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Unggah screenshot transfer/QRIS agar admin dapat memverifikasi lebih cepat.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 border border-[#0a0a0a] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-[#0a0a0a] hover:text-white dark:border-[#f4f4f1] dark:hover:bg-[#f4f4f1] dark:hover:text-[#0a0a0a]">
                    <Upload className="h-3.5 w-3.5" />
                    {proofPreview ? 'Ganti Bukti' : 'Pilih Gambar'}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleProofUpload}
                      className="sr-only"
                    />
                  </label>
                  {proofPreview && (
                    <span className="text-xs font-medium">
                      Bukti terkirim — Menunggu verifikasi
                    </span>
                  )}
                </div>
                {proofError && <p className="mt-2 text-xs text-red-700 dark:text-red-400">{proofError}</p>}
                {proofPreview && (
                  <img
                    src={proofPreview}
                    alt="Bukti pembayaran"
                    className="mt-3 max-h-40 border border-neutral-200 object-contain dark:border-neutral-700"
                  />
                )}
              </div>

              {/* Ringkasan Item */}
              <div className="space-y-1.5 border-t border-neutral-200 pt-4 text-xs dark:border-neutral-800">
                {confirmedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-2 text-neutral-700 dark:text-neutral-300">
                    <span>
                      {item.nama} ({item.ukuran}) × {item.qty}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {step !== 'done' && items.length > 0 && (
          <div className="border-t border-neutral-200 bg-[#fafaf8] px-6 py-5 dark:border-neutral-800 dark:bg-[#0e0e0f]">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Ongkos Kirim</span>
                <span className="tabular-nums">
                  {ongkir === 0 ? 'Gratis' : formatRupiah(ongkir)}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-2.5 text-base font-semibold dark:border-neutral-800">
                <span>Total</span>
                <span className="tabular-nums">{formatRupiah(total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 w-full bg-[#0a0a0a] py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
              >
                Lanjut ke Pembayaran
              </button>
            ) : (
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="border border-neutral-300 bg-white px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1] dark:hover:border-[#f4f4f1] cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 bg-[#0a0a0a] py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
                >
                  Buat Pesanan
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'done' && (
          <div className="border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
            <button
              type="button"
              onClick={handleClose}
              className="w-full bg-[#0a0a0a] py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
            >
              Selesai &amp; Kembali Belanja
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
