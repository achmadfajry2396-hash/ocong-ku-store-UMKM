import {
  useMemo,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  Trash2,
  Pencil,
  Plus,
  Upload,
  X,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Sun,
  Moon,
} from 'lucide-react';
import type { Category, Order, OrderStatus, PaymentStatus, Product } from '../types';
import { compressImageFile, formatRupiah, slugify } from '../data/seedData';
import { ProductVisual } from './ProductVisual';
import { RevenuePanel } from './RevenuePanel';

interface AdminDashboardProps {
  categories: Category[];
  products: Product[];
  orders: Order[];
  adminName: string;
  isDark: boolean;
  onToggleDark: () => void;
  onSaveCategory: (cat: Omit<Category, 'id'>, editId?: number) => void;
  onDeleteCategory: (id: number) => { ok: boolean; message?: string };
  onSaveProduct: (prod: Omit<Product, 'id' | 'createdAt'>, editId?: number) => void;
  onDeleteProduct: (id: number) => void;
  onUpdateOrderStatus: (orderId: number, status: OrderStatus) => void;
  onUpdatePaymentStatus: (orderId: number, status: PaymentStatus) => void;
  onLogout: () => void;
  onBackToCatalog: () => void;
}

type AdminTab = 'pendapatan' | 'produk' | 'kategori' | 'pesanan';

const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Terverifikasi',
];

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function AdminDashboard({
  categories,
  products,
  orders,
  adminName,
  isDark,
  onToggleDark,
  onSaveCategory,
  onDeleteCategory,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdatePaymentStatus,
  onLogout,
  onBackToCatalog,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('pendapatan');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Category Form State
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [catNama, setCatNama] = useState('');
  const [catDeskripsi, setCatDeskripsi] = useState('');

  // Product Form State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProdId, setEditingProdId] = useState<number | null>(null);
  const [prodNama, setProdNama] = useState('');
  const [prodKategoriId, setProdKategoriId] = useState<number>(categories[0]?.id ?? 1);
  const [prodHarga, setProdHarga] = useState('');
  const [prodStok, setProdStok] = useState('');
  const [prodUkuran, setProdUkuran] = useState('S, M, L, XL');
  const [prodMaterial, setProdMaterial] = useState('');
  const [prodDeskripsi, setProdDeskripsi] = useState('');
  const [prodGambar, setProdGambar] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Orders UI State
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(orders[0]?.id ?? null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<'Semua' | OrderStatus>('Semua');
  const [proofLightbox, setProofLightbox] = useState<string | null>(null);

  const notify = (type: 'ok' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  };

  const categoryNameById = useMemo(() => {
    const map = new Map<number, string>();
    categories.forEach((c) => map.set(c.id, c.nama));
    return map;
  }, [categories]);

  const metrics = useMemo(() => {
    const verifyCount = orders.filter((o) => o.statusPembayaran === 'Menunggu Verifikasi').length;
    const totalRevenue = orders
      .filter((o) => o.status !== 'Dibatalkan')
      .reduce((acc, o) => acc + o.totalHarga, 0);
    return { verifyCount, totalRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'Semua') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCatNama('');
    setCatDeskripsi('');
  };

  const handleCategorySubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = catNama.trim();
    if (!trimmed) {
      notify('error', 'Nama kategori wajib diisi.');
      return;
    }
    onSaveCategory(
      {
        nama: trimmed,
        slug: slugify(trimmed),
        deskripsi: catDeskripsi.trim(),
      },
      editingCatId ?? undefined
    );
    notify('ok', editingCatId ? 'Kategori berhasil diperbarui.' : 'Kategori baru ditambahkan.');
    resetCategoryForm();
  };

  const startEditCategory = (cat: Category) => {
    setEditingCatId(cat.id);
    setCatNama(cat.nama);
    setCatDeskripsi(cat.deskripsi);
  };

  const handleDeleteCat = (cat: Category) => {
    const res = onDeleteCategory(cat.id);
    if (!res.ok) {
      notify('error', res.message ?? 'Kategori tidak dapat dihapus.');
    } else {
      notify('ok', `Kategori "${cat.nama}" dihapus.`);
      if (editingCatId === cat.id) resetCategoryForm();
    }
  };

  const resetProductForm = () => {
    setEditingProdId(null);
    setProdNama('');
    setProdKategoriId(categories[0]?.id ?? 1);
    setProdHarga('');
    setProdStok('');
    setProdUkuran('S, M, L, XL');
    setProdMaterial('');
    setProdDeskripsi('');
    setProdGambar('');
    setUploadError('');
    setShowProductForm(false);
  };

  const startNewProduct = () => {
    resetProductForm();
    setProdKategoriId(categories[0]?.id ?? 1);
    setShowProductForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEditProduct = (prod: Product) => {
    setEditingProdId(prod.id);
    setProdNama(prod.nama);
    setProdKategoriId(prod.kategoriId);
    setProdHarga(String(prod.harga));
    setProdStok(String(prod.stok));
    setProdUkuran(prod.ukuran);
    setProdMaterial(prod.material);
    setProdDeskripsi(prod.deskripsi);
    setProdGambar(prod.gambar);
    setUploadError('');
    setShowProductForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const processSelectedImage = async (file: File) => {
    setUploadError('');
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setUploadError('Ekstensi tidak valid. Gunakan JPG, JPEG, PNG, atau WEBP.');
      return;
    }
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setUploadError('Tipe file tidak sesuai dengan gambar yang diizinkan.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Ukuran file melebihi batas maksimal 4 MB.');
      return;
    }
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(file, 900, 0.84);
      setProdGambar(compressed);
    } catch {
      setUploadError('Gagal memproses foto produk.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processSelectedImage(file);
    e.target.value = '';
  };

  const handleDropImage = async (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processSelectedImage(file);
  };

  const handleProductSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nama = prodNama.trim();
    const harga = Number(prodHarga);
    const stok = Number(prodStok);

    if (!nama || Number.isNaN(harga) || harga <= 0 || Number.isNaN(stok) || stok < 0) {
      notify('error', 'Periksa kembali nama, harga, dan stok produk.');
      return;
    }
    if (!prodGambar) {
      notify('error', 'Silakan unggah foto produk terlebih dahulu.');
      return;
    }
    if (!categories.some((c) => c.id === prodKategoriId)) {
      notify('error', 'Pilih kategori yang valid terlebih dahulu.');
      return;
    }

    onSaveProduct(
      {
        kategoriId: prodKategoriId,
        nama,
        slug: slugify(nama),
        harga: Math.round(harga),
        stok: Math.round(stok),
        ukuran: prodUkuran.trim() || 'All Size',
        material: prodMaterial.trim() || 'Bahan Pilihan Lokal',
        deskripsi: prodDeskripsi.trim() || 'Produk unggulan Ocong Ku Store.',
        gambar: prodGambar,
      },
      editingProdId ?? undefined
    );
    notify('ok', editingProdId ? 'Produk berhasil diperbarui.' : 'Produk baru berhasil ditambahkan.');
    resetProductForm();
  };

  return (
    <div className="min-h-screen bg-white text-[#0a0a0a] transition-colors dark:bg-[#0e0e0f] dark:text-[#f4f4f1]">
      {/* Sticky Modern Header Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-white/95 px-5 py-4 backdrop-blur-sm dark:border-neutral-800 dark:bg-[#0e0e0f]/95 lg:px-10">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
            Dashboard Admin
          </p>
          <h1 className="text-xl font-semibold tracking-tight">Ocong Ku Store</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.1em]">
          <span className="hidden text-neutral-500 dark:text-neutral-400 sm:inline">
            {adminName}
          </span>
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            className="inline-flex items-center gap-1.5 whitespace-nowrap border border-neutral-300 px-3 py-2 transition-colors hover:border-[#0a0a0a] dark:border-neutral-700 dark:hover:border-[#f4f4f1] cursor-pointer"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isDark ? 'Terang' : 'Gelap'}</span>
          </button>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="whitespace-nowrap border border-neutral-300 px-4 py-2 transition-colors hover:border-[#0a0a0a] dark:border-neutral-700 dark:hover:border-[#f4f4f1] cursor-pointer"
          >
            Lihat Toko
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="whitespace-nowrap bg-[#0a0a0a] px-4 py-2 text-white transition-opacity hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
          >
            Keluar
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-10">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-6 border-b border-neutral-200 pb-8 dark:border-neutral-800 md:grid-cols-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
              Total Produk
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{products.length}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
              Kategori
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{categories.length}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
              Perlu Verifikasi Bayar
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{metrics.verifyCount}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
              Total Penjualan Aktif
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums lg:text-3xl">
              {formatRupiah(metrics.totalRevenue)}
            </p>
          </div>
        </div>

        {/* Feedback Line */}
        {feedback && (
          <div
            role="status"
            className={`mt-6 flex items-center justify-between border px-4 py-3 text-sm ${
              feedback.type === 'ok'
                ? 'border-[#0a0a0a] bg-neutral-50 text-[#0a0a0a] dark:border-[#f4f4f1] dark:bg-[#1a1a1d] dark:text-[#f4f4f1]'
                : 'border-red-700 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/40 dark:text-red-200'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Tutup pesan"
              className="cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-8 flex items-center gap-6 overflow-x-auto border-b border-neutral-200 dark:border-neutral-800 sm:gap-8">
          {(
            [
              { id: 'pendapatan', label: 'Pendapatan & Excel' },
              { id: 'produk', label: `Produk (${products.length})` },
              { id: 'kategori', label: `Kategori (${categories.length})` },
              { id: 'pesanan', label: `Pesanan (${orders.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#0a0a0a] text-[#0a0a0a] dark:border-[#f4f4f1] dark:text-[#f4f4f1]'
                  : 'border-transparent text-neutral-500 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB: PENDAPATAN & EXCEL */}
        {activeTab === 'pendapatan' && <RevenuePanel orders={orders} />}

        {/* TAB: PRODUK */}
        {activeTab === 'produk' && (
          <div className="mt-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Tambahkan barang baru lengkap dengan foto produk, kategori, stok, dan ukuran.
              </p>
              <button
                type="button"
                onClick={startNewProduct}
                className="inline-flex shrink-0 items-center gap-2 bg-[#0a0a0a] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Produk &amp; Foto
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={handleProductSubmit}
                className="mb-10 border border-neutral-300 bg-[#fafaf8] p-5 dark:border-neutral-700 dark:bg-[#141416] sm:p-7"
              >
                <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.1em]">
                    {editingProdId ? 'Edit Produk' : 'Tambah Barang Baru'}
                  </h2>
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="p-1 text-neutral-500 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                    aria-label="Tutup form"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left: Photo Dropzone & Preview */}
                  <div className="lg:col-span-4">
                    <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                      Foto Produk *
                    </label>
                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDropImage}
                      className={`group relative flex aspect-[3/4] w-full cursor-pointer flex-col items-center justify-center overflow-hidden border-2 border-dashed transition-colors ${
                        isDragging
                          ? 'border-[#0a0a0a] bg-neutral-100 dark:border-[#f4f4f1] dark:bg-neutral-800'
                          : 'border-neutral-300 bg-white hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#0e0e0f] dark:hover:border-[#f4f4f1]'
                      }`}
                    >
                      {prodGambar ? (
                        <>
                          <ProductVisual
                            src={prodGambar}
                            alt="Pratinjau foto produk"
                            className="h-full w-full"
                          />
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-black/65 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white opacity-0 transition-opacity group-hover:opacity-100">
                            <Upload className="h-3.5 w-3.5" />
                            Ganti Foto
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2 px-6 text-center">
                          <ImagePlus className="h-8 w-8 stroke-[1.25] text-neutral-500" />
                          <p className="text-xs font-semibold">
                            {isUploading ? 'Memproses gambar...' : 'Klik atau tarik foto ke sini'}
                          </p>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                            JPG, PNG, atau WEBP (maks. 4 MB)
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                    {uploadError && (
                      <p className="mt-2 text-xs text-red-700 dark:text-red-400">{uploadError}</p>
                    )}
                    {prodGambar && (
                      <button
                        type="button"
                        onClick={() => setProdGambar('')}
                        className="mt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500 hover:text-red-700 dark:text-neutral-400 dark:hover:text-red-400 cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>

                  {/* Right: Product Fields */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8 lg:content-start">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Nama Produk *
                      </label>
                      <input
                        type="text"
                        required
                        value={prodNama}
                        onChange={(e) => setProdNama(e.target.value)}
                        placeholder="Contoh: Boxy Tee Washed Navy"
                        className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Kategori *
                      </label>
                      <select
                        value={prodKategoriId}
                        onChange={(e) => setProdKategoriId(Number(e.target.value))}
                        className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.nama}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Harga (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        min={1000}
                        value={prodHarga}
                        onChange={(e) => setProdHarga(e.target.value)}
                        placeholder="185000"
                        className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm tabular-nums focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Stok *
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={prodStok}
                        onChange={(e) => setProdStok(e.target.value)}
                        placeholder="15"
                        className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm tabular-nums focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Pilihan Ukuran
                      </label>
                      <input
                        type="text"
                        value={prodUkuran}
                        onChange={(e) => setProdUkuran(e.target.value)}
                        placeholder="S, M, L, XL"
                        className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Material
                      </label>
                      <input
                        type="text"
                        value={prodMaterial}
                        onChange={(e) => setProdMaterial(e.target.value)}
                        placeholder="100% Cotton Combed 240gsm"
                        className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Deskripsi Produk
                      </label>
                      <textarea
                        rows={3}
                        value={prodDeskripsi}
                        onChange={(e) => setProdDeskripsi(e.target.value)}
                        placeholder="Detail potongan, perawatan, dan kelebihan bahan..."
                        className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 sm:col-span-2">
                      <button
                        type="submit"
                        disabled={isUploading}
                        className="bg-[#0a0a0a] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white hover:opacity-85 disabled:opacity-50 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
                      >
                        {editingProdId ? 'Simpan Perubahan' : 'Publikasikan Produk'}
                      </button>
                      <button
                        type="button"
                        onClick={resetProductForm}
                        className="border border-neutral-300 bg-white px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Mobile Product Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:hidden">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="flex gap-4 border border-neutral-200 p-3 dark:border-neutral-800"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#f4f4f2]">
                    <ProductVisual
                      src={prod.gambar}
                      alt={prod.nama}
                      filter={prod.imageFilter}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                        {categoryNameById.get(prod.kategoriId) ?? '—'}
                      </p>
                      <p className="text-sm font-semibold leading-snug">{prod.nama}</p>
                      <p className="mt-1 text-xs tabular-nums">
                        {formatRupiah(prod.harga)} · Stok {prod.stok}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditProduct(prod)}
                        className="border border-neutral-300 px-2.5 py-1 text-[10px] font-semibold uppercase dark:border-neutral-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProduct(prod.id);
                          notify('ok', `Produk "${prod.nama}" dihapus.`);
                        }}
                        className="border border-neutral-300 px-2.5 py-1 text-[10px] font-semibold uppercase text-red-700 dark:border-neutral-700 dark:text-red-400 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Product Table */}
            <div className="hidden overflow-x-auto border-t border-neutral-200 dark:border-neutral-800 md:block">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-[0.1em] text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                    <th className="py-3.5 pr-4 font-semibold">Produk</th>
                    <th className="py-3.5 pr-4 font-semibold">Kategori</th>
                    <th className="py-3.5 pr-4 font-semibold">Harga</th>
                    <th className="py-3.5 pr-4 font-semibold">Stok</th>
                    <th className="py-3.5 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr
                      key={prod.id}
                      className="border-b border-neutral-200 dark:border-neutral-800"
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-11 shrink-0 overflow-hidden bg-[#f4f4f2]">
                            <ProductVisual
                              src={prod.gambar}
                              alt={prod.nama}
                              filter={prod.imageFilter}
                              className="h-full w-full"
                            />
                          </div>
                          <div>
                            <p className="font-medium">{prod.nama}</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                              {prod.ukuran}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-neutral-700 dark:text-neutral-300">
                        {categoryNameById.get(prod.kategoriId) ?? '—'}
                      </td>
                      <td className="py-4 pr-4 font-medium tabular-nums">
                        {formatRupiah(prod.harga)}
                      </td>
                      <td className="py-4 pr-4 tabular-nums">
                        <span className={prod.stok === 0 ? 'font-medium text-red-700 dark:text-red-400' : ''}>
                          {prod.stok}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditProduct(prod)}
                            className="inline-flex items-center gap-1 border border-neutral-300 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] hover:border-[#0a0a0a] dark:border-neutral-700 dark:hover:border-[#f4f4f1] cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProduct(prod.id);
                              notify('ok', `Produk "${prod.nama}" dihapus.`);
                            }}
                            className="inline-flex items-center gap-1 border border-neutral-300 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-red-700 hover:border-red-700 dark:border-neutral-700 dark:text-red-400 dark:hover:border-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: KATEGORI */}
        {activeTab === 'kategori' && (
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <form
              onSubmit={handleCategorySubmit}
              className="border border-neutral-200 bg-[#fafaf8] p-6 dark:border-neutral-800 dark:bg-[#141416] lg:col-span-4 lg:self-start"
            >
              <h2 className="text-sm font-semibold uppercase tracking-[0.1em]">
                {editingCatId ? 'Edit Kategori' : 'Tambah Kategori'}
              </h2>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                    Nama Kategori
                  </label>
                  <input
                    type="text"
                    required
                    value={catNama}
                    onChange={(e) => setCatNama(e.target.value)}
                    placeholder="Contoh: Kemeja"
                    className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={3}
                    value={catDeskripsi}
                    onChange={(e) => setCatDeskripsi(e.target.value)}
                    placeholder="Deskripsi untuk pengunjung..."
                    className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1]"
                  />
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="bg-[#0a0a0a] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-white hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
                  >
                    {editingCatId ? 'Perbarui' : 'Simpan'}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={resetCategoryForm}
                      className="border border-neutral-300 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] dark:border-neutral-700 dark:bg-[#0e0e0f] cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="lg:col-span-8">
              <div className="overflow-x-auto border-t border-neutral-200 dark:border-neutral-800">
                <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-[0.1em] text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                      <th className="py-3.5 pr-4 font-semibold">Nama</th>
                      <th className="py-3.5 pr-4 font-semibold">Slug</th>
                      <th className="py-3.5 pr-4 font-semibold">Produk</th>
                      <th className="py-3.5 text-right font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => {
                      const count = products.filter((p) => p.kategoriId === cat.id).length;
                      return (
                        <tr
                          key={cat.id}
                          className="border-b border-neutral-200 dark:border-neutral-800"
                        >
                          <td className="py-4 pr-4">
                            <p className="font-medium">{cat.nama}</p>
                            {cat.deskripsi && (
                              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                                {cat.deskripsi}
                              </p>
                            )}
                          </td>
                          <td className="py-4 pr-4 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                            {cat.slug}
                          </td>
                          <td className="py-4 pr-4 tabular-nums">{count}</td>
                          <td className="py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => startEditCategory(cat)}
                                className="border border-neutral-300 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] hover:border-[#0a0a0a] dark:border-neutral-700 dark:hover:border-[#f4f4f1] cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCat(cat)}
                                className="border border-neutral-300 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-red-700 hover:border-red-700 dark:border-neutral-700 dark:text-red-400 dark:hover:border-red-400 cursor-pointer"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PESANAN */}
        {activeTab === 'pesanan' && (
          <div className="mt-8">
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {(['Semua', ...ORDER_STATUSES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                    orderStatusFilter === st
                      ? 'bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                      : 'border border-neutral-300 bg-white text-neutral-700 hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-neutral-300 dark:hover:border-[#f4f4f1]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                return (
                  <div key={order.id} className="py-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                          <span className="font-mono font-medium text-[#0a0a0a] dark:text-[#f4f4f1]">
                            {order.kodePesanan}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{order.createdAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.channelPembayaran}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.statusPembayaran}</span>
                        </div>
                        <p className="mt-1 text-base font-semibold">
                          {order.namaPembeli}{' '}
                          <span className="text-sm font-normal text-neutral-500 dark:text-neutral-400">
                            ({order.noHp})
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-base font-semibold tabular-nums">
                          {formatRupiah(order.totalHarga)}
                        </span>
                        <select
                          aria-label={`Ubah status pesanan ${order.kodePesanan}`}
                          value={order.status}
                          onChange={(e) => {
                            const next = e.target.value as OrderStatus;
                            onUpdateOrderStatus(order.id, next);
                            notify('ok', `Status pesanan ${order.kodePesanan} diubah ke ${next}.`);
                          }}
                          className="border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-[0.06em] focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#141416] dark:text-[#f4f4f1] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-600 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                        >
                          Detail
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 grid grid-cols-1 gap-6 bg-[#fafaf8] p-5 dark:bg-[#141416] md:grid-cols-3">
                        <div className="space-y-2 text-sm">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                            Alamat Pengiriman
                          </p>
                          <p>{order.alamat}</p>
                          {order.catatan && (
                            <p className="text-xs text-neutral-600 dark:text-neutral-400">
                              Catatan: {order.catatan}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2 text-sm">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                            Pembayaran ({order.channelPembayaran})
                          </p>
                          <p className="font-mono text-xs text-neutral-700 dark:text-neutral-300">
                            Tujuan: {order.nomorTujuan}
                          </p>
                          <select
                            aria-label={`Verifikasi pembayaran ${order.kodePesanan}`}
                            value={order.statusPembayaran}
                            onChange={(e) => {
                              const next = e.target.value as PaymentStatus;
                              onUpdatePaymentStatus(order.id, next);
                              notify('ok', `Status pembayaran ${order.kodePesanan}: ${next}.`);
                            }}
                            className="mt-1 w-full border border-neutral-300 bg-white px-2.5 py-1.5 text-xs focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] cursor-pointer"
                          >
                            {PAYMENT_STATUSES.map((ps) => (
                              <option key={ps} value={ps}>
                                {ps}
                              </option>
                            ))}
                          </select>
                          {order.buktiBayar && (
                            <button
                              type="button"
                              onClick={() => setProofLightbox(order.buktiBayar ?? null)}
                              className="mt-2 inline-block border border-neutral-300 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#0e0e0f] cursor-pointer"
                            >
                              Lihat Bukti Transfer
                            </button>
                          )}
                        </div>

                        <div>
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                            Rincian Barang
                          </p>
                          <ul className="space-y-1.5 text-sm">
                            {order.items.map((item, idx) => (
                              <li key={idx} className="flex justify-between gap-4">
                                <span>
                                  {item.nama} ({item.ukuran}) × {item.qty}
                                </span>
                                <span className="font-medium tabular-nums">
                                  {formatRupiah(item.subtotal)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredOrders.length === 0 && (
                <p className="py-12 text-center text-sm text-neutral-500">
                  Tidak ada pesanan untuk status ini.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox for Payment Proof */}
      {proofLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setProofLightbox(null)}
        >
          <div className="relative max-h-[90vh] max-w-lg bg-white p-4 dark:bg-[#141416]">
            <button
              type="button"
              onClick={() => setProofLightbox(null)}
              aria-label="Tutup bukti transfer"
              className="absolute right-3 top-3 bg-white p-1.5 text-[#0a0a0a] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={proofLightbox}
              alt="Bukti pembayaran pelanggan"
              className="max-h-[80vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
