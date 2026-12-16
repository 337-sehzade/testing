(() => {
  'use strict';

  const STORAGE_KEYS = {
    fleet: 'velodrive-fleet',
    bookings: 'velodrive-bookings',
    theme: 'velodrive-theme'
  };

  const DEFAULT_FLEET = [
    { id: 'innova-zenix', name: 'Toyota Kijang Innova Zenix', category: 'MPV', transmission: 'Automatic', seats: 7, fuel: 'Hybrid', year: 2025, rating: '4.9', pricePerDay: 750000, accent: '#2563eb', status: 'Tersedia' },
    { id: 'xpander-cross', name: 'Mitsubishi Xpander Cross', category: 'MPV', transmission: 'Automatic', seats: 7, fuel: 'Bensin', year: 2024, rating: '4.8', pricePerDay: 520000, accent: '#0ea5e9', status: 'Disewa' },
    { id: 'fortuner-gr', name: 'Toyota Fortuner GR Sport', category: 'SUV', transmission: 'Automatic', seats: 7, fuel: 'Diesel', year: 2025, rating: '4.9', pricePerDay: 1150000, accent: '#334155', status: 'Tersedia' },
    { id: 'hrv-rs', name: 'Honda HR-V RS Turbo', category: 'SUV', transmission: 'Automatic', seats: 5, fuel: 'Bensin', year: 2024, rating: '4.9', pricePerDay: 650000, accent: '#dc2626', status: 'Disewa' },
    { id: 'brio-rs', name: 'Honda Brio RS', category: 'City Car', transmission: 'Manual', seats: 5, fuel: 'Bensin', year: 2024, rating: '4.8', pricePerDay: 340000, accent: '#f59e0b', status: 'Tersedia' },
    { id: 'ioniq-5', name: 'Hyundai Ioniq 5 Signature', category: 'Electric', transmission: 'Automatic', seats: 5, fuel: 'Listrik (EV)', year: 2025, rating: '5.0', pricePerDay: 1350000, accent: '#10b981', status: 'Servis' }
  ];

  const DEFAULT_BOOKINGS = [
    { id: 'VD-2041', customer: 'Raka Pratama', phone: '0812-8899-1122', carId: 'innova-zenix', carName: 'Toyota Kijang Innova Zenix', days: 3, driver: 'self', total: 2250000, status: 'Selesai' },
    { id: 'VD-2042', customer: 'Nadia Kusuma', phone: '0813-4455-7788', carId: 'hrv-rs', carName: 'Honda HR-V RS Turbo', days: 2, driver: 'with-driver', total: 1600000, status: 'Berjalan' },
    { id: 'VD-2043', customer: 'Dimas Wijaya', phone: '0819-3322-9900', carId: 'xpander-cross', carName: 'Mitsubishi Xpander Cross', days: 4, driver: 'self', total: 2080000, status: 'Berjalan' },
    { id: 'VD-2044', customer: 'Siti Rahma', phone: '0857-1122-3344', carId: 'fortuner-gr', carName: 'Toyota Fortuner GR Sport', days: 2, driver: 'with-driver', total: 2600000, status: 'Menunggu' }
  ];

  const WEEKLY_REVENUE = [
    { day: 'Sen', value: 1850000 },
    { day: 'Sel', value: 2400000 },
    { day: 'Rab', value: 1600000 },
    { day: 'Kam', value: 3100000 },
    { day: 'Jum', value: 2750000 },
    { day: 'Sab', value: 4200000 },
    { day: 'Min', value: 3650000 }
  ];

  let fleet = loadData(STORAGE_KEYS.fleet, DEFAULT_FLEET);
  let bookings = loadData(STORAGE_KEYS.bookings, DEFAULT_BOOKINGS);
  let currentView = 'overview';

  const els = {
    sidebar: document.getElementById('admin-sidebar'),
    mobileSidebarBtn: document.getElementById('mobile-sidebar-btn'),
    sidebarCloseBtn: document.getElementById('sidebar-close-btn'),
    sidebarLinks: document.querySelectorAll('.sidebar-link'),
    viewSections: document.querySelectorAll('.view-section'),
    pageTitle: document.getElementById('page-title'),
    themeToggle: document.getElementById('admin-theme-toggle'),
    kpiRevenue: document.getElementById('kpi-revenue'),
    kpiActiveBookings: document.getElementById('kpi-active-bookings'),
    kpiPendingNote: document.getElementById('kpi-pending-note'),
    kpiAvailableCars: document.getElementById('kpi-available-cars'),
    kpiTotalCars: document.getElementById('kpi-total-cars'),
    kpiOccupancy: document.getElementById('kpi-occupancy'),
    revenueChart: document.getElementById('revenue-chart'),
    bookingSearch: document.getElementById('booking-search'),
    bookingStatusFilter: document.getElementById('booking-status-filter'),
    bookingsTbody: document.getElementById('bookings-tbody'),
    fleetTbody: document.getElementById('fleet-tbody'),
    openAddCarBtn: document.getElementById('open-add-car-btn'),
    addCarModal: document.getElementById('add-car-modal'),
    closeAddCarBtn: document.getElementById('close-add-car-btn'),
    cancelAddCarBtn: document.getElementById('cancel-add-car-btn'),
    addCarForm: document.getElementById('add-car-form'),
    toast: document.getElementById('admin-toast')
  };

  function loadData(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return structuredClone(fallback);
      }
      return JSON.parse(raw);
    } catch {
      return structuredClone(fallback);
    }
  }

  function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function formatIDR(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 3500);
  }

  function renderKPIs() {
    const validRevenue = bookings
      .filter((b) => b.status === 'Berjalan' || b.status === 'Selesai')
      .reduce((sum, b) => sum + Number(b.total || 0), 0);

    const activeCount = bookings.filter((b) => b.status === 'Berjalan' || b.status === 'Menunggu').length;
    const pendingCount = bookings.filter((b) => b.status === 'Menunggu').length;
    const availableCount = fleet.filter((c) => (c.status || 'Tersedia') === 'Tersedia').length;
    const rentedCount = fleet.filter((c) => c.status === 'Disewa').length;
    const occupancy = fleet.length > 0 ? Math.round((rentedCount / fleet.length) * 100) : 0;

    els.kpiRevenue.textContent = formatIDR(validRevenue);
    els.kpiActiveBookings.textContent = String(activeCount);
    els.kpiPendingNote.textContent = `${pendingCount} menunggu konfirmasi`;
    els.kpiAvailableCars.textContent = String(availableCount);
    els.kpiTotalCars.textContent = `Dari ${fleet.length} total armada`;
    els.kpiOccupancy.textContent = `${occupancy}%`;
  }

  function renderChart() {
    const maxVal = Math.max(...WEEKLY_REVENUE.map((d) => d.value), 1);
    els.revenueChart.innerHTML = WEEKLY_REVENUE.map((item) => {
      const pct = Math.max(12, Math.round((item.value / maxVal) * 100));
      const shortVal = `${(item.value / 1000000).toFixed(1)}jt`;
      return `
        <div class="chart-col">
          <span class="chart-bar-value">${shortVal}</span>
          <div class="chart-bar" style="height: ${pct}%" title="${item.day}: ${formatIDR(item.value)}"></div>
          <span class="chart-day">${item.day}</span>
        </div>
      `;
    }).join('');
  }

  function getStatusClass(status) {
    return `status-${status.toLowerCase()}`;
  }

  function renderBookings() {
    const query = els.bookingSearch.value.trim().toLowerCase();
    const filter = els.bookingStatusFilter.value;

    const rows = bookings.filter((b) => {
      const matchStatus = filter === 'all' || b.status === filter;
      const matchQuery =
        b.customer.toLowerCase().includes(query) ||
        b.carName.toLowerCase().includes(query) ||
        b.id.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

    if (rows.length === 0) {
      els.bookingsTbody.innerHTML = `
        <tr>
          <td colspan="7">Tidak ada pesanan yang cocok dengan filter saat ini.</td>
        </tr>
      `;
      return;
    }

    els.bookingsTbody.innerHTML = rows.map((b) => {
      const driverLabel = b.driver === 'with-driver' ? 'Dengan Sopir' : 'Lepas Kunci';
      let actions = '';
      if (b.status === 'Menunggu') {
        actions = `
          <button type="button" class="btn btn-primary btn-sm" data-action="approve" data-id="${b.id}">Mulai Sewa</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-action="cancel" data-id="${b.id}">Batalkan</button>
        `;
      } else if (b.status === 'Berjalan') {
        actions = `
          <button type="button" class="btn btn-secondary btn-sm" data-action="complete" data-id="${b.id}">Selesaikan</button>
        `;
      } else {
        actions = `<small>Tercatat</small>`;
      }

      return `
        <tr>
          <td><strong>${b.id}</strong></td>
          <td>
            <strong>${b.customer}</strong>
            <small>${b.phone}</small>
          </td>
          <td>${b.carName}</td>
          <td>
            <strong>${b.days} Hari</strong>
            <small>${driverLabel}</small>
          </td>
          <td><strong>${formatIDR(b.total)}</strong></td>
          <td><span class="status-pill ${getStatusClass(b.status)}">${b.status}</span></td>
          <td><div class="action-group">${actions}</div></td>
        </tr>
      `;
    }).join('');
  }

  function renderFleetTable() {
    els.fleetTbody.innerHTML = fleet.map((car) => {
      const status = car.status || 'Tersedia';
      return `
        <tr>
          <td>
            <strong>${car.name}</strong>
            <small>Tahun ${car.year || 2025}</small>
          </td>
          <td>${car.category}</td>
          <td>${car.transmission} • ${car.seats} Kursi</td>
          <td><strong>${formatIDR(car.pricePerDay)}</strong></td>
          <td>
            <label class="sr-only" for="status-${car.id}">Status ${car.name}</label>
            <select id="status-${car.id}" class="fleet-status-select" data-car-id="${car.id}">
              <option value="Tersedia" ${status === 'Tersedia' ? 'selected' : ''}>Tersedia</option>
              <option value="Disewa" ${status === 'Disewa' ? 'selected' : ''}>Disewa</option>
              <option value="Servis" ${status === 'Servis' ? 'selected' : ''}>Servis</option>
            </select>
          </td>
        </tr>
      `;
    }).join('');
  }

  function switchView(view) {
    currentView = view;
    els.sidebarLinks.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === view);
    });

    const titles = {
      overview: 'Ringkasan Operasional',
      bookings: 'Daftar Pesanan Masuk',
      fleet: 'Manajemen Armada'
    };
    els.pageTitle.textContent = titles[view] || 'Dashboard Pengelola';

    els.viewSections.forEach((sec) => {
      const allowed = sec.dataset.section.split(' ');
      sec.hidden = !allowed.includes(view);
    });

    els.sidebar.classList.remove('is-open');
    els.mobileSidebarBtn.setAttribute('aria-expanded', 'false');
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  }

  function openAddCarModal() {
    els.addCarModal.hidden = false;
    document.getElementById('new-car-name').focus();
  }

  function closeAddCarModal() {
    els.addCarModal.hidden = true;
    els.openAddCarBtn.focus();
  }

  // Event Listeners
  els.sidebarLinks.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  els.mobileSidebarBtn.addEventListener('click', () => {
    const open = els.sidebar.classList.toggle('is-open');
    els.mobileSidebarBtn.setAttribute('aria-expanded', String(open));
  });

  els.sidebarCloseBtn.addEventListener('click', () => {
    els.sidebar.classList.remove('is-open');
    els.mobileSidebarBtn.setAttribute('aria-expanded', 'false');
  });

  els.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
  });

  els.bookingSearch.addEventListener('input', renderBookings);
  els.bookingStatusFilter.addEventListener('change', renderBookings);

  els.bookingsTbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    const booking = bookings.find((b) => b.id === id);
    if (!booking) return;

    if (action === 'approve') booking.status = 'Berjalan';
    if (action === 'complete') booking.status = 'Selesai';
    if (action === 'cancel') booking.status = 'Dibatalkan';

    saveData(STORAGE_KEYS.bookings, bookings);
    renderKPIs();
    renderBookings();
    showToast(`Status pesanan ${booking.id} diubah menjadi ${booking.status}.`);
  });

  els.fleetTbody.addEventListener('change', (e) => {
    const sel = e.target.closest('.fleet-status-select');
    if (!sel) return;
    const car = fleet.find((c) => c.id === sel.dataset.carId);
    if (!car) return;

    car.status = sel.value;
    saveData(STORAGE_KEYS.fleet, fleet);
    renderKPIs();
    showToast(`Status ${car.name} diperbarui ke ${car.status}.`);
  });

  els.openAddCarBtn.addEventListener('click', openAddCarModal);
  els.closeAddCarBtn.addEventListener('click', closeAddCarModal);
  els.cancelAddCarBtn.addEventListener('click', closeAddCarModal);
  els.addCarModal.addEventListener('click', (e) => {
    if (e.target === els.addCarModal) closeAddCarModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.addCarModal.hidden) {
      closeAddCarModal();
    }
  });

  els.addCarForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('new-car-name').value.trim();
    const category = document.getElementById('new-car-category').value;
    const transmission = document.getElementById('new-car-transmission').value;
    const seats = Number(document.getElementById('new-car-seats').value) || 5;
    const pricePerDay = Number(document.getElementById('new-car-price').value) || 400000;

    const newCar = {
      id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      name,
      category,
      transmission,
      seats,
      fuel: category === 'Electric' ? 'Listrik (EV)' : 'Bensin',
      year: 2026,
      rating: '5.0',
      pricePerDay,
      accent: '#2563eb',
      status: 'Tersedia'
    };

    fleet.unshift(newCar);
    saveData(STORAGE_KEYS.fleet, fleet);
    els.addCarForm.reset();
    closeAddCarModal();
    renderKPIs();
    renderFleetTable();
    switchView('fleet');
    showToast(`Armada baru "${name}" berhasil ditambahkan.`);
  });

  initTheme();
  renderKPIs();
  renderChart();
  renderBookings();
  renderFleetTable();
})();
