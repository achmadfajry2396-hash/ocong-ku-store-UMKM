// Ocong Ku Store — Vanilla JavaScript Enhancements

document.addEventListener('DOMContentLoaded', () => {
  // Toggle menu navigasi mobile
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const menuPanel = document.querySelector('[data-menu-panel]');
  if (menuBtn && menuPanel) {
    menuBtn.addEventListener('click', () => {
      menuPanel.classList.toggle('is-open');
    });
  }

  // Tutup banner promo atas
  const promoCloseBtn = document.querySelector('[data-promo-close]');
  const promoBar = document.querySelector('[data-promo-bar]');
  if (promoCloseBtn && promoBar) {
    promoCloseBtn.addEventListener('click', () => {
      promoBar.style.display = 'none';
    });
  }

  // Fokus otomatis ke input pencarian dari rail kanan
  const searchFocusBtn = document.querySelector('[data-focus-search]');
  const searchInput = document.querySelector('#search-input');
  if (searchFocusBtn && searchInput) {
    searchFocusBtn.addEventListener('click', () => {
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => searchInput.focus(), 200);
    });
  }

  // Kalkulasi total harga otomatis pada halaman pemesanan
  const qtyInput = document.querySelector('#jumlah-input');
  const priceNode = document.querySelector('[data-unit-price]');
  const totalOutput = document.querySelector('[data-total-preview]');
  if (qtyInput && priceNode && totalOutput) {
    const unitPrice = Number(priceNode.getAttribute('data-unit-price')) || 0;
    const formatIdr = (val) =>
      'Rp ' + Number(val).toLocaleString('id-ID');

    const updateTotal = () => {
      const qty = Math.max(1, Number(qtyInput.value) || 1);
      totalOutput.textContent = formatIdr(qty * unitPrice);
    };

    qtyInput.addEventListener('input', updateTotal);
    updateTotal();
  }

  // Konfirmasi hapus data di dashboard admin
  const confirmForms = document.querySelectorAll('form[data-confirm]');
  confirmForms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      const message = form.getAttribute('data-confirm') || 'Yakin ingin menghapus data ini?';
      if (!window.confirm(message)) {
        e.preventDefault();
      }
    });
  });

  // Validasi awal ukuran & ekstensi file gambar sebelum upload
  const fileInput = document.querySelector('input[type="file"][name="gambar"]');
  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const allowedExt = ['jpg', 'jpeg', 'png', 'webp'];
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (!allowedExt.includes(ext)) {
        window.alert('Format gambar harus JPG, JPEG, PNG, atau WEBP.');
        fileInput.value = '';
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        window.alert('Ukuran file maksimal 2 MB.');
        fileInput.value = '';
      }
    });
  }
});
