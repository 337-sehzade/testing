(() => {
  'use strict';

  const DRIVER_FEE_PER_DAY = 150000;

  const FLEET = [
    {
      id: 'innova-zenix',
      name: 'Toyota Kijang Innova Zenix',
      category: 'MPV',
      transmission: 'Automatic',
      seats: 7,
      fuel: 'Hybrid',
      year: 2025,
      rating: '4.9',
      pricePerDay: 750000,
      accent: '#2563eb'
    },
    {
      id: 'xpander-cross',
      name: 'Mitsubishi Xpander Cross',
      category: 'MPV',
      transmission: 'Automatic',
      seats: 7,
      fuel: 'Bensin',
      year: 2024,
      rating: '4.8',
      pricePerDay: 520000,
      accent: '#0ea5e9'
    },
    {
      id: 'fortuner-gr',
      name: 'Toyota Fortuner GR Sport',
      category: 'SUV',
      transmission: 'Automatic',
      seats: 7,
      fuel: 'Diesel',
      year: 2025,
      rating: '4.9',
      pricePerDay: 1150000,
      accent: '#334155'
    },
    {
      id: 'hrv-rs',
      name: 'Honda HR-V RS Turbo',
      category: 'SUV',
      transmission: 'Automatic',
      seats: 5,
      fuel: 'Bensin',
      year: 2024,
      rating: '4.9',
      pricePerDay: 650000,
      accent: '#dc2626'
    },
    {
      id: 'brio-rs',
      name: 'Honda Brio RS',
      category: 'City Car',
      transmission: 'Manual',
      seats: 5,
      fuel: 'Bensin',
      year: 2024,
      rating: '4.8',
      pricePerDay: 340000,
      accent: '#f59e0b'
    },
    {
      id: 'ioniq-5',
      name: 'Hyundai Ioniq 5 Signature',
      category: 'Electric',
      transmission: 'Automatic',
      seats: 5,
      fuel: 'Listrik (EV)',
      year: 2025,
      rating: '5.0',
      pricePerDay: 1350000,
      accent: '#10b981'
    }
  ];

  const state = {
    category: 'all',
    transmission: 'all',
    search: '',
    selectedCar: null,
    defaultDays: 1,
    defaultDriver: 'self',
    lastFocusedElement: null
  };

  const els = {
    fleetGrid: document.getElementById('fleet-grid'),
    filterChips: document.querySelectorAll('.filter-chip'),
    fleetSearch: document.getElementById('fleet-search'),
    transmissionSelect: document.getElementById('transmission-select'),
    themeToggle: document.getElementById('theme-toggle'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mainNav: document.getElementById('main-nav'),
    quickSearchForm: document.getElementById('quick-search-form'),
    pickupDate: document.getElementById('pickup-date'),
    returnDate: document.getElementById('return-date'),
    driverOption: document.getElementById('driver-option'),
    modal: document.getElementById('booking-modal'),
    closeModalBtn: document.getElementById('close-modal-btn'),
    cancelModalBtn: document.getElementById('cancel-modal-btn'),
    bookingForm: document.getElementById('booking-form'),
    selectedCarSummary: document.getElementById('selected-car-summary'),
    modalDays: document.getElementById('modal-days'),
    modalDriver: document.getElementById('modal-driver'),
    priceBreakdown: document.getElementById('price-breakdown'),
    toast: document.getElementById('toast')
  };

  function formatIDR(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  function renderCarSvg(accent) {
    return `
      <svg width="210" height="96" viewBox="0 0 210 96" fill="none" aria-hidden="true">
        <ellipse cx="105" cy="84" rx="84" ry="8" fill="rgba(15,23,42,0.14)" />
        <path d="M24 58C24 48 32 42 42 40L66 22C74 16 84 14 96 14H134C147 14 158 19 166 28L178 41C187 43 192 49 192 58V66C192 70 189 73 185 73H172C170 62 161 55 150 55C139 55 130 62 128 73H82C80 62 71 55 60 55C49 55 40 62 38 73H30C26 73 24 70 24 66V58Z" fill="${accent}" />
        <path d="M72 24H131C141 24 149 28 156 36L161 42H62L72 24Z" fill="rgba(255,255,255,0.85)" />
        <circle cx="60" cy="73" r="13" fill="#0f172a" />
        <circle cx="60" cy="73" r="6" fill="#cbd5e1" />
        <circle cx="150" cy="73" r="13" fill="#0f172a" />
        <circle cx="150" cy="73" r="6" fill="#cbd5e1" />
      </svg>
    `;
  }

  function getFilteredFleet() {
    return FLEET.filter((car) => {
      const matchCategory = state.category === 'all' || car.category === state.category;
      const matchTransmission = state.transmission === 'all' || car.transmission === state.transmission;
      const matchSearch = car.name.toLowerCase().includes(state.search.trim().toLowerCase());
      return matchCategory && matchTransmission && matchSearch;
    });
  }

  function renderFleet() {
    const items = getFilteredFleet();
    if (items.length === 0) {
      els.fleetGrid.innerHTML = `
        <div class="empty-state">
          <h3>Armada tidak ditemukan</h3>
          <p>Coba ubah kata kunci pencarian atau pilih kategori mobil lainnya.</p>
        </div>
      `;
      return;
    }

    els.fleetGrid.innerHTML = items.map((car) => `
      <article class="car-card">
        <div class="car-visual">
          <span class="car-category-tag">${car.category}</span>
          ${renderCarSvg(car.accent)}
        </div>
        <div class="car-body">
          <div class="car-title-row">
            <h3>${car.name}</h3>
            <span class="car-rating" aria-label="Rating ${car.rating} dari 5">★ ${car.rating}</span>
          </div>
          <ul class="car-specs" aria-label="Spesifikasi ${car.name}">
            <li>${car.transmission}</li>
            <li>${car.seats} Kursi</li>
            <li>${car.fuel}</li>
            <li>${car.year}</li>
          </ul>
          <div class="car-footer">
            <div class="car-price">
              <strong>${formatIDR(car.pricePerDay)}</strong>
              <span>per 24 jam</span>
            </div>
            <button type="button" class="btn btn-primary book-btn" data-car-id="${car.id}">
              Sewa Unit
            </button>
          </div>
        </div>
      </article>
    `).join('');
  }

  function updatePriceBreakdown() {
    if (!state.selectedCar) return;
    const days = Math.max(1, parseInt(els.modalDays.value, 10) || 1);
    const withDriver = els.modalDriver.value === 'with-driver';
    const driverTotal = withDriver ? DRIVER_FEE_PER_DAY * days : 0;
    const total = state.selectedCar.pricePerDay * days + driverTotal;

    els.priceBreakdown.innerHTML = `
      <span>Estimasi Total (${days} hari${withDriver ? ' + Sopir' : ''})</span>
      <strong>${formatIDR(total)}</strong>
    `;
  }

  function openBookingModal(carId) {
    const car = FLEET.find((item) => item.id === carId);
    if (!car) return;

    state.lastFocusedElement = document.activeElement;
    state.selectedCar = car;
    els.modalDays.value = String(state.defaultDays);
    els.modalDriver.value = state.defaultDriver;

    els.selectedCarSummary.innerHTML = `
      <strong>${car.name}</strong>
      <p>${car.category} • ${car.transmission} • ${car.seats} Kursi • ${formatIDR(car.pricePerDay)}/hari</p>
    `;

    updatePriceBreakdown();
    els.modal.hidden = false;
    document.getElementById('customer-name').focus();
  }

  function closeBookingModal() {
    els.modal.hidden = true;
    state.selectedCar = null;
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 4000);
  }

  function initDates() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const toInput = (d) => d.toISOString().split('T')[0];
    els.pickupDate.value = toInput(today);
    els.pickupDate.min = toInput(today);
    els.returnDate.value = toInput(tomorrow);
    els.returnDate.min = toInput(tomorrow);
  }

  function initTheme() {
    const saved = localStorage.getItem('velodrive-theme');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  }

  // Event Listeners
  els.filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      els.filterChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      state.category = chip.dataset.category;
      renderFleet();
    });
  });

  els.fleetSearch.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderFleet();
  });

  els.transmissionSelect.addEventListener('change', (e) => {
    state.transmission = e.target.value;
    renderFleet();
  });

  els.fleetGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.book-btn');
    if (btn) openBookingModal(btn.dataset.carId);
  });

  els.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('velodrive-theme', next);
  });

  els.mobileMenuBtn.addEventListener('click', () => {
    const isOpen = els.mainNav.classList.toggle('is-open');
    els.mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  els.quickSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const start = new Date(els.pickupDate.value);
    const end = new Date(els.returnDate.value);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    state.defaultDays = diff > 0 ? diff : 1;
    state.defaultDriver = els.driverOption.value;

    document.getElementById('armada').scrollIntoView({ behavior: 'smooth' });
    showToast(`Menampilkan unit tersedia untuk ${state.defaultDays} hari.`);
  });

  els.modalDays.addEventListener('input', updatePriceBreakdown);
  els.modalDriver.addEventListener('change', updatePriceBreakdown);
  els.closeModalBtn.addEventListener('click', closeBookingModal);
  els.cancelModalBtn.addEventListener('click', closeBookingModal);

  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) closeBookingModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.modal.hidden) {
      closeBookingModal();
    }
  });

  els.bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('customer-name').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();
    const days = Math.max(1, parseInt(els.modalDays.value, 10) || 1);
    const driver = els.modalDriver.value;
    const car = state.selectedCar;
    const carName = car ? car.name : 'Mobil';
    const total = car ? car.pricePerDay * days + (driver === 'with-driver' ? DRIVER_FEE_PER_DAY * days : 0) : 0;

    try {
      const existing = JSON.parse(localStorage.getItem('velodrive-bookings') || '[]');
      existing.unshift({
        id: `VD-${Math.floor(3000 + Math.random() * 6999)}`,
        customer: name,
        phone,
        carId: car ? car.id : '',
        carName,
        days,
        driver,
        total,
        status: 'Menunggu'
      });
      localStorage.setItem('velodrive-bookings', JSON.stringify(existing));
    } catch {
      // Ignore storage quota errors
    }

    closeBookingModal();
    els.bookingForm.reset();
    showToast(`Terima kasih ${name}! Pesanan ${carName} telah diterima.`);
  });

  initTheme();
  initDates();
  renderFleet();
})();
