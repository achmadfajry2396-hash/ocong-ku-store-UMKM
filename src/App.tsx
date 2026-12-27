import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import type {
  AppView,
  CartItem,
  Category,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  UserAccount,
} from './types';
import {
  HERO_IMAGE,
  SEED_CATEGORIES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_USERS,
  TOTE_IMAGE,
  demoHashPassword,
  formatRupiah,
} from './data/seedData';
import { BrandMark } from './components/BrandMark';
import { ProductVisual } from './components/ProductVisual';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { AdminDashboard } from './components/AdminDashboard';

const STORAGE_KEYS = {
  categories: 'oks_categories_v2',
  products: 'oks_products_v3',
  orders: 'oks_orders_v3',
  cart: 'oks_cart_v2',
  users: 'oks_users_v2',
  session: 'oks_session_v2',
  theme: 'oks_theme_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });
  const [categories, setCategories] = useState<Category[]>(() =>
    readStorage(STORAGE_KEYS.categories, SEED_CATEGORIES)
  );
  const [products, setProducts] = useState<Product[]>(() => {
    const loaded = readStorage<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS);
    return loaded.map((p) => (p.gambar === 'svg:tote' ? { ...p, gambar: TOTE_IMAGE } : p));
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const loaded = readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    return loaded.map((o) => ({
      ...o,
      metodePembayaran: o.metodePembayaran ?? 'qris',
      channelPembayaran: o.channelPembayaran ?? 'QRIS',
      nomorTujuan: o.nomorTujuan ?? 'ID1026889044112',
      statusPembayaran: o.statusPembayaran ?? 'Menunggu Pembayaran',
    }));
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    const loaded = readStorage<CartItem[]>(STORAGE_KEYS.cart, []);
    return loaded.map((i) => (i.gambar === 'svg:tote' ? { ...i, gambar: TOTE_IMAGE } : i));
  });
  const [users, setUsers] = useState<UserAccount[]>(() =>
    readStorage(STORAGE_KEYS.users, SEED_USERS)
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    readStorage(STORAGE_KEYS.session, null)
  );

  // Navigation & UI state
  const [view, setView] = useState<AppView>('catalog');
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);
  const catalogSectionRef = useRef<HTMLElement>(null);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem(STORAGE_KEYS.theme, 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem(STORAGE_KEYS.theme, 'light');
    }
  }, [isDark]);

  // Persist to localStorage
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(currentUser));
  }, [currentUser]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? '' : curr));
    }, 2400);
  };

  const categoryMap = useMemo(() => {
    const map = new Map<number, Category>();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((prod) => {
      const cat = categoryMap.get(prod.kategoriId);
      const matchCat =
        activeCategorySlug === 'all' || (cat && cat.slug === activeCategorySlug);
      const matchQuery =
        q === '' ||
        prod.nama.toLowerCase().includes(q) ||
        prod.deskripsi.toLowerCase().includes(q) ||
        (cat?.nama.toLowerCase().includes(q) ?? false);
      return matchCat && matchQuery;
    });
  }, [products, activeCategorySlug, searchQuery, categoryMap]);

  const activeCategoryName = useMemo(() => {
    if (activeCategorySlug === 'all') return 'Semua Produk';
    return categories.find((c) => c.slug === activeCategorySlug)?.nama ?? 'Semua Produk';
  }, [categories, activeCategorySlug]);

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  // Actions
  const handleSelectCategory = (slug: string, scroll = true) => {
    setActiveCategorySlug(slug);
    setView('catalog');
    setMobileMenuOpen(false);
    if (scroll) {
      if (slug !== 'all') {
        window.setTimeout(() => {
          catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleOpenSearch = () => {
    setView('catalog');
    setShowSearchBar(true);
    setMobileMenuOpen(false);
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
  };

  const handleAddToCart = (product: Product, ukuran: string, qty: number) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.ukuran === ukuran
      );
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          nama: product.nama,
          harga: product.harga,
          ukuran,
          qty,
          gambar: product.gambar,
          imageFilter: product.imageFilter,
        },
      ];
    });
    showToast(`${product.nama} ditambahkan ke tas.`);
  };

  const handleUpdateCartQty = (productId: number, ukuran: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.ukuran === ukuran
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveCartItem = (productId: number, ukuran: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.ukuran === ukuran))
    );
  };

  const handlePlaceOrder = (info: {
    namaPembeli: string;
    noHp: string;
    alamat: string;
    catatan: string;
    metodePembayaran: PaymentMethod;
    channelPembayaran: string;
    nomorTujuan: string;
  }): Order => {
    const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
    const ongkir = subtotal >= 300000 ? 0 : 20000;
    const totalHarga = subtotal + ongkir;
    const now = new Date();
    const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const nextId = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1;
    const kodePesanan = `OKS-${dateStamp}-${String(nextId).padStart(2, '0')}`;

    const newOrder: Order = {
      id: nextId,
      kodePesanan,
      namaPembeli: info.namaPembeli,
      noHp: info.noHp,
      alamat: info.alamat,
      catatan: info.catatan,
      totalHarga,
      status: 'Menunggu',
      metodePembayaran: info.metodePembayaran,
      channelPembayaran: info.channelPembayaran,
      nomorTujuan: info.nomorTujuan,
      statusPembayaran: 'Menunggu Pembayaran',
      items: cart.map((item) => ({
        productId: item.productId,
        nama: item.nama,
        harga: item.harga,
        ukuran: item.ukuran,
        qty: item.qty,
        subtotal: item.harga * item.qty,
      })),
      createdAt: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`,
    };

    setProducts((prev) =>
      prev.map((prod) => {
        const bought = cart
          .filter((i) => i.productId === prod.id)
          .reduce((s, i) => s + i.qty, 0);
        if (bought <= 0) return prod;
        return { ...prod, stok: Math.max(0, prod.stok - bought) };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const handleUploadPaymentProof = (orderId: number, proofDataUrl: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              buktiBayar: proofDataUrl,
              statusPembayaran: 'Menunggu Verifikasi',
            }
          : o
      )
    );
  };

  // Auth handlers
  const handleLogin = (email: string, password: string) => {
    const hash = demoHashPassword(password);
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === hash
    );
    if (!found) {
      return { ok: false, message: 'Email atau password tidak sesuai.' };
    }
    setCurrentUser(found);
    if (found.role === 'admin') {
      setView('admin');
    }
    return { ok: true };
  };

  const handleRegister = (nama: string, email: string, password: string) => {
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, message: 'Email sudah terdaftar.' };
    }
    const newUser: UserAccount = {
      id: users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1,
      nama,
      email,
      passwordHash: demoHashPassword(password),
      role: 'pelanggan',
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    return { ok: true };
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('catalog');
  };

  // Admin CRUD handlers
  const handleSaveCategory = (cat: Omit<Category, 'id'>, editId?: number) => {
    if (editId) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editId ? { ...c, ...cat } : c))
      );
    } else {
      const nextId =
        categories.length > 0 ? Math.max(...categories.map((c) => c.id)) + 1 : 1;
      setCategories((prev) => [...prev, { id: nextId, ...cat }]);
    }
  };

  const handleDeleteCategory = (id: number) => {
    const used = products.some((p) => p.kategoriId === id);
    if (used) {
      return {
        ok: false,
        message: 'Kategori tidak dapat dihapus karena masih digunakan oleh produk.',
      };
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (activeCategorySlug === categories.find((c) => c.id === id)?.slug) {
      setActiveCategorySlug('all');
    }
    return { ok: true };
  };

  const handleSaveProduct = (
    prod: Omit<Product, 'id' | 'createdAt'>,
    editId?: number
  ) => {
    if (editId) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editId ? { ...p, ...prod } : p))
      );
    } else {
      const nextId =
        products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
      const today = new Date().toISOString().slice(0, 10);
      setProducts((prev) => [{ id: nextId, createdAt: today, ...prod }, ...prev]);
    }
  };

  const handleDeleteProduct = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpdateOrderStatus = (orderId: number, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handleUpdatePaymentStatus = (orderId: number, statusPembayaran: PaymentStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, statusPembayaran } : o))
    );
  };

  if (view === 'admin' && currentUser?.role === 'admin') {
    return (
      <AdminDashboard
        categories={categories}
        products={products}
        orders={orders}
        adminName={currentUser.nama}
        isDark={isDark}
        onToggleDark={() => setIsDark((v) => !v)}
        onSaveCategory={handleSaveCategory}
        onDeleteCategory={handleDeleteCategory}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onUpdatePaymentStatus={handleUpdatePaymentStatus}
        onLogout={handleLogout}
        onBackToCatalog={() => setView('catalog')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#0a0a0a] transition-colors dark:bg-[#0e0e0f] dark:text-[#f4f4f1]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur-sm dark:border-neutral-800 dark:bg-[#0e0e0f]/95 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle menu navigasi"
          className="inline-flex h-9 w-9 items-center justify-center cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={() => handleSelectCategory('all')}
          className="whitespace-nowrap text-[12px] font-bold uppercase tracking-[0.16em] cursor-pointer"
        >
          Ocong Ku Store
        </button>

        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
          <button
            type="button"
            onClick={() => setIsDark((v) => !v)}
            aria-label={isDark ? 'Mode terang' : 'Mode gelap'}
            className="p-1 cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleOpenSearch}
            aria-label="Cari produk"
            className="p-1 cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="whitespace-nowrap tabular-nums cursor-pointer"
          >
            Tas ({totalBagCount})
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi Mobile"
          className="fixed inset-x-0 top-[53px] z-30 border-b border-neutral-200 bg-white px-6 py-5 shadow-lg dark:border-neutral-800 dark:bg-[#141416] lg:hidden"
        >
          <ul className="space-y-3 text-[12px] font-semibold uppercase tracking-[0.08em]">
            <li>
              <button
                type="button"
                onClick={() => handleSelectCategory('all')}
                className={activeCategorySlug === 'all' ? 'underline underline-offset-4' : ''}
              >
                Semua Produk
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={
                    activeCategorySlug === cat.slug ? 'underline underline-offset-4' : ''
                  }
                >
                  {cat.nama}
                </button>
              </li>
            ))}
            <li className="pt-2">
              <span className="block h-px w-4 bg-[#0a0a0a] dark:bg-[#f4f4f1]" />
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setView('about');
                }}
              >
                Tentang
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (currentUser?.role === 'admin') {
                    setView('admin');
                  } else {
                    setAuthOpen(true);
                  }
                }}
              >
                {currentUser?.role === 'admin' ? 'Dashboard Admin' : 'Akun / Admin'}
              </button>
            </li>
          </ul>
        </nav>
      )}

      {/* 3-Column Modern Editorial Storefront */}
      <div className="flex min-h-screen w-full">
        {/* LEFT RAIL */}
        <aside className="sticky top-0 hidden h-screen w-[200px] shrink-0 flex-col justify-between bg-white px-6 py-5 transition-colors dark:bg-[#0e0e0f] lg:flex xl:w-[216px]">
          <div className="overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => handleSelectCategory('all')}
              className="mb-7 block w-full text-left text-[#0a0a0a] focus:outline-none dark:text-[#f4f4f1] cursor-pointer"
              aria-label="Kembali ke beranda Ocong Ku Store"
            >
              <BrandMark className="h-auto w-[144px]" />
            </button>

            <nav aria-label="Kategori Produk">
              <ul className="space-y-[7px] text-[11px] font-semibold uppercase tracking-[0.07em] leading-snug">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('all')}
                    className={`whitespace-nowrap text-left transition-colors hover:underline underline-offset-4 cursor-pointer ${
                      view === 'catalog' && activeCategorySlug === 'all'
                        ? 'underline decoration-1'
                        : ''
                    }`}
                  >
                    Semua Produk
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(cat.slug)}
                      className={`whitespace-nowrap text-left transition-colors hover:underline underline-offset-4 cursor-pointer ${
                        view === 'catalog' && activeCategorySlug === cat.slug
                          ? 'underline decoration-1'
                          : ''
                      }`}
                    >
                      {cat.nama}
                    </button>
                  </li>
                ))}

                <li className="py-1.5" aria-hidden="true">
                  <span className="block h-px w-3 bg-[#0a0a0a] dark:bg-[#f4f4f1]" />
                </li>

                <li>
                  <button
                    type="button"
                    onClick={() => setView('about')}
                    className={`whitespace-nowrap text-left hover:underline underline-offset-4 cursor-pointer ${
                      view === 'about' ? 'underline decoration-1' : ''
                    }`}
                  >
                    Tentang
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      if (currentUser?.role === 'admin') {
                        setView('admin');
                      } else {
                        setAuthOpen(true);
                      }
                    }}
                    className="whitespace-nowrap text-left hover:underline underline-offset-4 cursor-pointer"
                  >
                    {currentUser?.role === 'admin'
                      ? 'Dashboard Admin'
                      : currentUser
                      ? `Akun (${currentUser.nama.split(' ')[0]})`
                      : 'Akun / Admin'}
                  </button>
                </li>
                {currentUser && currentUser.role !== 'admin' && (
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="whitespace-nowrap text-left text-neutral-500 hover:text-[#0a0a0a] hover:underline underline-offset-4 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                    >
                      Keluar
                    </button>
                  </li>
                )}
              </ul>
            </nav>
          </div>

          <div className="pt-4 text-[10px] font-semibold uppercase tracking-[0.08em]">
            ID / RP
          </div>
        </aside>

        {/* CENTER COLUMN */}
        <main className="min-w-0 flex-1 bg-white transition-colors dark:bg-[#0e0e0f]">
          {view === 'about' ? (
            <section className="mx-auto max-w-2xl px-6 py-20 lg:px-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                Tentang Brand
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">
                Ocong Ku Store
              </h1>
              <p className="mt-6 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
                Ocong Ku Store adalah label lokal yang memproduksi pakaian harian dan
                aksesoris berpotongan santai dengan material tebal dan tahan pakai. Setiap
                koleksi dikerjakan dalam jumlah terbatas agar kualitas jahitan, potongan,
                dan tekstur kain tetap terjaga.
              </p>
              <div className="mt-10 grid grid-cols-1 gap-6 border-t border-neutral-200 pt-8 dark:border-neutral-800 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                    Jam Operasional
                  </p>
                  <p className="mt-2 text-sm">Senin – Sabtu, 09.00 – 18.00 WIB</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
                    Metode Pembayaran
                  </p>
                  <p className="mt-2 text-sm">
                    QRIS, E-Wallet (DANA, GoPay, OVO, ShopeePay), dan Transfer Bank (BCA, Mandiri, BRI, BNI).
                  </p>
                </div>
              </div>
              <div className="mt-10">
                <button
                  type="button"
                  onClick={() => handleSelectCategory('all')}
                  className="bg-[#0a0a0a] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
                >
                  Lihat Katalog
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* Full-Bleed Editorial Hero */}
              <section className="relative w-full overflow-hidden bg-neutral-900">
                <img
                  src={HERO_IMAGE}
                  alt="Kampanye editorial Ocong Ku Store"
                  referrerPolicy="no-referrer"
                  className="block h-[54vh] min-h-[360px] max-h-[780px] w-full object-cover object-center lg:h-[82vh]"
                />

                {showPromoBanner && (
                  <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/55 to-transparent px-4 pb-8 pt-4 text-center">
                    <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                      <span>Gratis ongkir min. Rp 300.000 · QRIS, E-Wallet &amp; Transfer Bank</span>
                      <span aria-hidden="true">-</span>
                      <button
                        type="button"
                        onClick={() => setShowPromoBanner(false)}
                        className="underline underline-offset-4 hover:opacity-80 cursor-pointer"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-6 pb-8 pt-24 text-white lg:px-8">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/85">
                      Rilis Terbaru
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl text-balance">
                      Ocong Ku Store
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      catalogSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      })
                    }
                    className="whitespace-nowrap border border-white/90 bg-white/10 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#0a0a0a] cursor-pointer"
                  >
                    Belanja Sekarang
                  </button>
                </div>
              </section>

              {/* Expandable Search Bar */}
              {showSearchBar && (
                <div className="border-b border-neutral-200 bg-white px-5 py-4 dark:border-neutral-800 dark:bg-[#0e0e0f] lg:px-0">
                  <div className="flex items-center gap-3">
                    <Search className="h-4 w-4 shrink-0 text-neutral-500" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari produk berdasarkan nama atau kategori..."
                      aria-label="Cari produk"
                      className="flex-1 bg-transparent py-1 text-sm focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-500 hover:text-[#0a0a0a] dark:hover:text-white cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowSearchBar(false);
                        setSearchQuery('');
                      }}
                      aria-label="Tutup pencarian"
                      className="p-1 text-neutral-500 hover:text-[#0a0a0a] dark:hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Catalog Section */}
              <section
                ref={catalogSectionRef}
                id="katalog"
                className="px-4 pb-20 pt-10 lg:px-0 lg:pt-12"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4 dark:border-neutral-800">
                  <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em]">
                    {activeCategoryName} ({filteredProducts.length})
                  </h2>
                  <div className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.08em]">
                    {!showSearchBar && (
                      <button
                        type="button"
                        onClick={handleOpenSearch}
                        className="text-neutral-600 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                      >
                        Cari Produk
                      </button>
                    )}
                    {(activeCategorySlug !== 'all' || searchQuery !== '') && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategorySlug('all');
                          setSearchQuery('');
                        }}
                        className="underline underline-offset-4 cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Responsive Category Tabs Strip */}
                <div className="mb-7 flex items-center gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('all', false)}
                    className={`whitespace-nowrap px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                      activeCategorySlug === 'all'
                        ? 'bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                        : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#0a0a0a] dark:border-neutral-800 dark:bg-[#141416] dark:text-neutral-300 dark:hover:border-[#f4f4f1]'
                    }`}
                  >
                    Semua
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.slug, false)}
                      className={`whitespace-nowrap px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                        activeCategorySlug === cat.slug
                          ? 'bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                          : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#0a0a0a] dark:border-neutral-800 dark:bg-[#141416] dark:text-neutral-300 dark:hover:border-[#f4f4f1]'
                      }`}
                    >
                      {cat.nama}
                    </button>
                  ))}
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="py-24 text-center">
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                      Tidak ada produk yang cocok dengan pencarian Anda.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-4 xl:gap-y-10">
                    {filteredProducts.map((product) => {
                      const catName = categoryMap.get(product.kategoriId)?.nama ?? 'Produk';
                      return (
                        <article key={product.id} className="group flex flex-col">
                          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f4f4f2]">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="block h-full w-full text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a0a0a]"
                            >
                              <ProductVisual
                                src={product.gambar}
                                alt={product.nama}
                                filter={product.imageFilter}
                                className="h-full w-full"
                              />
                            </button>

                            {product.stok === 0 && (
                              <span className="pointer-events-none absolute left-3 top-3 bg-[#0a0a0a] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                                Habis
                              </span>
                            )}

                            {product.stok > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const firstSize =
                                    product.ukuran.split(',')[0]?.trim() || 'All Size';
                                  handleAddToCart(product, firstSize, 1);
                                  setCartOpen(true);
                                }}
                                className="absolute inset-x-3 bottom-3 hidden bg-[#0a0a0a]/95 py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-white opacity-0 transition-opacity duration-200 hover:bg-[#0a0a0a] group-hover:opacity-100 lg:block cursor-pointer"
                              >
                                Tambah Cepat ke Tas
                              </button>
                            )}
                          </div>

                          <div className="mt-3 flex flex-1 flex-col justify-between">
                            <div>
                              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
                                {catName}
                              </p>
                              <h3 className="mt-1 text-[14px] font-semibold leading-snug">
                                <button
                                  type="button"
                                  onClick={() => setSelectedProduct(product)}
                                  className="text-left underline-offset-4 hover:underline cursor-pointer"
                                >
                                  {product.nama}
                                </button>
                              </h3>
                            </div>
                            <div className="mt-1.5 flex items-baseline justify-between gap-2">
                              <span className="text-[13px] tabular-nums">
                                {formatRupiah(product.harga)}
                              </span>
                              <button
                                type="button"
                                disabled={product.stok <= 0}
                                onClick={() => {
                                  const firstSize =
                                    product.ukuran.split(',')[0]?.trim() || 'All Size';
                                  handleAddToCart(product, firstSize, 1);
                                  setCartOpen(true);
                                }}
                                className="text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-600 underline-offset-4 hover:text-[#0a0a0a] hover:underline disabled:no-underline disabled:opacity-40 dark:text-neutral-400 dark:hover:text-white cursor-pointer disabled:cursor-not-allowed"
                              >
                                + Tas
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Clean Store Footer */}
              <footer className="border-t border-neutral-200 px-4 py-10 dark:border-neutral-800 lg:px-0">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.12em]">
                      Ocong Ku Store
                    </p>
                    <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                      Senin – Sabtu, 09.00 – 18.00 WIB · Pengiriman ke seluruh Indonesia
                    </p>
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 sm:text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0a0a0a] dark:text-[#f4f4f1]">
                      Pembayaran Didukung
                    </p>
                    <p className="mt-1">
                      QRIS · DANA · GoPay · OVO · ShopeePay · BCA · Mandiri · BRI · BNI
                    </p>
                  </div>
                </div>
              </footer>
            </>
          )}
        </main>

        {/* RIGHT RAIL */}
        <aside className="sticky top-0 hidden h-screen w-[144px] shrink-0 flex-col items-end justify-between bg-white px-6 py-5 transition-colors dark:bg-[#0e0e0f] lg:flex xl:w-[156px]">
          <div className="flex flex-col items-end gap-2.5 text-[11px] font-semibold uppercase tracking-[0.08em]">
            <button
              type="button"
              onClick={handleOpenSearch}
              className="whitespace-nowrap hover:underline underline-offset-4 cursor-pointer"
            >
              Cari
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="whitespace-nowrap tabular-nums hover:underline underline-offset-4 cursor-pointer"
            >
              Tas ({totalBagCount})
            </button>
            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              className="mt-2 inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] text-neutral-500 transition-colors hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{isDark ? 'Terang' : 'Gelap'}</span>
            </button>
          </div>

          <div className="text-right text-[10px] font-semibold uppercase tracking-[0.08em]">
            &copy; 2026 Ocong Ku
          </div>
        </aside>
      </div>

      {/* Subtle Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 bg-[#0a0a0a] px-5 py-2.5 text-xs font-medium text-white shadow-lg dark:bg-[#f4f4f1] dark:text-[#0a0a0a]"
        >
          {toastMessage}
        </div>
      )}

      {/* Overlays & Modals */}
      <ProductDetailModal
        product={selectedProduct}
        categoryName={
          selectedProduct
            ? categoryMap.get(selectedProduct.kategoriId)?.nama ?? 'Produk'
            : ''
        }
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onUploadPaymentProof={handleUploadPaymentProof}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    </div>
  );
}
