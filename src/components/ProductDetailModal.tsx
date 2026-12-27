import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { Product } from '../types';
import { formatRupiah } from '../data/seedData';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  categoryName: string;
  onClose: () => void;
  onAddToCart: (product: Product, ukuran: string, qty: number) => void;
}

export function ProductDetailModal({
  product,
  categoryName,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const sizes = product
    ? product.ukuran
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : ['All Size'];

  const [selectedSize, setSelectedSize] = useState(sizes[0] ?? 'All Size');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      const parsed = product.ukuran
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      setSelectedSize(parsed[0] ?? 'All Size');
      setAddedFeedback(false);
    }
  }, [product]);

  if (!product) return null;

  const handleAdd = () => {
    if (product.stok <= 0) return;
    onAddToCart(product, selectedSize, 1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.nama}
        className="relative z-10 grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-neutral-200 bg-white text-[#0a0a0a] shadow-2xl dark:border-neutral-800 dark:bg-[#141416] dark:text-[#f4f4f1] md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center bg-white/90 text-[#0a0a0a] transition-colors hover:bg-[#0a0a0a] hover:text-white dark:bg-[#141416]/90 dark:text-[#f4f4f1] dark:hover:bg-[#f4f4f1] dark:hover:text-[#0a0a0a] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image */}
        <div className="aspect-[3/4] w-full bg-[#f4f4f2] md:col-span-7 md:aspect-auto md:min-h-[520px]">
          <ProductVisual
            src={product.gambar}
            alt={product.nama}
            filter={product.imageFilter}
            className="h-full w-full"
          />
        </div>

        {/* Right Purchase Module */}
        <div className="flex flex-col justify-between p-7 md:col-span-5 md:p-9">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
              {categoryName}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance">
              {product.nama}
            </h2>
            <p className="mt-3 text-lg font-medium tabular-nums">
              {formatRupiah(product.harga)}
            </p>

            <div className="my-6 border-t border-neutral-200 pt-5 dark:border-neutral-800">
              <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                {product.deskripsi}
              </p>
              <dl className="mt-5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
                <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2 dark:border-neutral-800">
                  <dt className="uppercase tracking-[0.08em] text-neutral-400 dark:text-neutral-500">
                    Material
                  </dt>
                  <dd className="text-right text-[#0a0a0a] dark:text-[#f4f4f1]">
                    {product.material}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2 dark:border-neutral-800">
                  <dt className="uppercase tracking-[0.08em] text-neutral-400 dark:text-neutral-500">
                    Ketersediaan
                  </dt>
                  <dd className="tabular-nums text-[#0a0a0a] dark:text-[#f4f4f1]">
                    {product.stok > 0 ? `Tersedia (${product.stok} pcs)` : 'Habis'}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                Pilih Ukuran
              </p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[44px] border px-3 py-2 text-xs font-medium uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-[#f4f4f1] dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                        : 'border-neutral-300 bg-white text-[#0a0a0a] hover:border-[#0a0a0a] dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:hover:border-[#f4f4f1]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <button
              type="button"
              disabled={product.stok <= 0}
              onClick={handleAdd}
              className="flex w-full items-center justify-center gap-2 bg-[#0a0a0a] py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-85 disabled:bg-neutral-300 disabled:text-neutral-500 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] dark:disabled:bg-neutral-800 dark:disabled:text-neutral-500 cursor-pointer disabled:cursor-not-allowed"
            >
              {product.stok <= 0 ? (
                'Stok Habis'
              ) : addedFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Ditambahkan ke Tas
                </>
              ) : (
                'Tambah ke Tas Belanja'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
