(() => {
  'use strict';

  /* =========================================================
     ROUTES - add the real filename/URL for each page here.
     An empty string means "page not available yet": the click
     is handled safely and the user sees a message (no broken link).
     ========================================================= */
  const ROUTES = {
    dashboard:    '',  // TODO: current page filename (leave '' to just scroll to top)
    listings:     '',  // TODO: add Listings page filename, e.g. 'listings.html'
    buyers:       '',  // TODO: add Buyers page filename
    rfqs:         '',  // TODO: add RFQs & Quotations page filename
    analytics:    '',  // TODO: add Analytics page filename
    orders:       '',  // TODO: add "All Orders" page filename
    orderDetails: '',  // TODO: add Order Details page filename (receives ?orderId=ORD-xxxxx&shipmentId=SHP-xxxxx)
    help:         '',  // TODO: add Help & Support page filename
    settings:     '',  // TODO: add Settings page filename
    privacy:      '',  // TODO: add Privacy Policy page filename
    terms:        '',  // TODO: add Terms of Use page filename
    login:        ''   // TODO: add Login page filename (used after Log out)
  };

  /* ---------- Data (replace with API response later) ---------- */
  const STATUS_OVERVIEW = [
    { label: 'Delivered',        count: 130, color: '#E07139' },
    { label: 'In Transit',       count: 82,  color: '#F3A072' },
    { label: 'Picked Up',        count: 25,  color: '#F7D08A' },
    { label: 'Out for Delivery', count: 22,  color: '#D34B24' },
    { label: 'Delayed',          count: 12,  color: '#AC3935' }
  ];

  const SHIPMENTS = [
    { shipmentId: 'SHP-50021', orderId: 'ORD-10045', buyer: 'ABC Electronics Pvt Ltd', status: 'In Transit',       updated: '11 Jun 2025, 08:00 AM' },
    { shipmentId: 'SHP-50020', orderId: 'ORD-10044', buyer: 'Sunrise Appliances',      status: 'Delivered',        updated: '10 Jun 2025, 04:45 PM' },
    { shipmentId: 'SHP-50019', orderId: 'ORD-10043', buyer: 'GreenTech Repairs',       status: 'Out for Delivery', updated: '10 Jun 2025, 09:20 AM' },
    { shipmentId: 'SHP-50018', orderId: 'ORD-10042', buyer: 'Metro Service Hub',       status: 'Delayed',          updated: '09 Jun 2025, 06:10 PM' },
    { shipmentId: 'SHP-50017', orderId: 'ORD-10041', buyer: 'Kaveri Traders',          status: 'Pending Pickup',   updated: '09 Jun 2025, 11:30 AM' }
  ];

  const $ = (id) => document.getElementById(id);

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg, isError = false) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.toggle('error', isError);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ---------- Navigation ---------- */
  function navigate(key, params) {
    if (!(key in ROUTES)) { toast('Unknown destination.', true); return; }
    const target = ROUTES[key];
    if (!target) {
      if (key === 'dashboard') { window.scrollTo({ top: 0 }); closeMenu(); return; }
      toast('This page is not linked yet. Add its URL in script.js (ROUTES).', true);
      return;
    }
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    window.location.href = target + qs;
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-route]');
    if (!link) return;
    e.preventDefault();
    navigate(link.dataset.route);
  });

  /* ---------- Mobile menu ---------- */
  const sidebar = $('sidebar'), scrim = $('scrim'), menuBtn = $('menuBtn');
  function openMenu()  { sidebar.classList.add('open'); scrim.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); }
  function closeMenu() { sidebar.classList.remove('open'); scrim.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => (sidebar.classList.contains('open') ? closeMenu() : openMenu()));
  scrim.addEventListener('click', closeMenu);
  window.addEventListener('resize', () => { if (window.innerWidth > 900) closeMenu(); });

  /* ---------- Donut + legend ---------- */
  function renderOverview() {
    const total = STATUS_OVERVIEW.reduce((s, x) => s + x.count, 0);
    let acc = 0;
    const stops = STATUS_OVERVIEW.map((x) => {
      const start = (acc / total) * 100;
      acc += x.count;
      return `${x.color} ${start.toFixed(2)}% ${((acc / total) * 100).toFixed(2)}%`;
    });
    $('donut').style.background = `conic-gradient(${stops.join(', ')})`;
    $('donutTotal').textContent = total;
    $('legend').innerHTML = '';
    STATUS_OVERVIEW.forEach((x) => {
      const li = document.createElement('li');
      const dot = document.createElement('i'); dot.style.background = x.color;
      const name = document.createElement('span'); name.textContent = x.label;
      const val = document.createElement('em');
      val.textContent = `${x.count} (${Math.round((x.count / total) * 100)}%)`;
      li.append(dot, name, val);
      $('legend').appendChild(li);
    });
  }

  /* ---------- Table ---------- */
  function renderRows(list) {
    const body = $('rows');
    body.innerHTML = '';
    if (!list.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5; td.className = 'empty';
      td.textContent = 'No shipments match your search. Try a different ID or reset the filters.';
      tr.appendChild(td); body.appendChild(tr);
    }
    list.forEach((s) => {
      const tr = document.createElement('tr');
      tr.className = 'clickable'; tr.tabIndex = 0;
      tr.setAttribute('aria-label', `Open order ${s.orderId}`);
      [s.shipmentId, s.orderId, s.buyer].forEach((v) => {
        const td = document.createElement('td'); td.textContent = v; tr.appendChild(td);
      });
      const st = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = 'badge'; badge.dataset.s = s.status; badge.textContent = s.status;
      st.appendChild(badge); tr.appendChild(st);
      const up = document.createElement('td'); up.textContent = s.updated; tr.appendChild(up);

      const open = () => navigate('orderDetails', { orderId: s.orderId, shipmentId: s.shipmentId });
      tr.addEventListener('click', open);
      tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      body.appendChild(tr);
    });
    $('resultCount').textContent = `Showing ${list.length} of ${SHIPMENTS.length} recent shipments`;
  }

  /* ---------- Search validation ---------- */
  const searchInput = $('search'), statusSelect = $('status'), searchError = $('searchError');
  const SEARCH_PATTERN = /^[A-Za-z0-9\s\-_.&]*$/;

  function validateSearch() {
    const v = searchInput.value.trim();
    let msg = '';
    if (v.length > 40) msg = 'Search must be 40 characters or fewer.';
    else if (!SEARCH_PATTERN.test(v)) msg = 'Use only letters, numbers, spaces, hyphens, dots or underscores.';
    else if (v.length === 1) msg = 'Enter at least 2 characters to search.';
    searchError.textContent = msg;
    searchInput.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  function applyFilters() {
    const q = searchInput.value.trim().toLowerCase();
    const st = statusSelect.value;
    if (!['all', ...new Set(SHIPMENTS.map((s) => s.status)), 'Picked Up', 'Out for Delivery', 'Pending Pickup'].includes(st)) {
      toast('Invalid status selected.', true); return;
    }
    renderRows(SHIPMENTS.filter((s) =>
      (st === 'all' || s.status === st) &&
      (!q || [s.shipmentId, s.orderId, s.buyer].some((f) => f.toLowerCase().includes(q)))
    ));
  }

  $('filterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateSearch()) { searchInput.focus(); toast('Please fix the search field.', true); return; }
    applyFilters();
    toast('Filters applied.');
  });
  searchInput.addEventListener('input', () => { if (validateSearch()) applyFilters(); });
  statusSelect.addEventListener('change', () => { if (validateSearch()) applyFilters(); });
  $('resetBtn').addEventListener('click', () => {
    $('filterForm').reset(); validateSearch(); renderRows(SHIPMENTS); toast('Filters reset.');
  });

  /* ---------- Logout modal ---------- */
  const modal = $('logoutModal');
  const showModal = () => { modal.hidden = false; $('logoutCancel').focus(); };
  const hideModal = () => { modal.hidden = true; $('logoutLink').focus(); };
  $('logoutLink').addEventListener('click', (e) => { e.preventDefault(); showModal(); });
  $('logoutCancel').addEventListener('click', hideModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) hideModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!modal.hidden) hideModal(); else closeMenu(); }
  });
  $('logoutConfirm').addEventListener('click', () => {
    try { sessionStorage.clear(); } catch (err) { /* storage unavailable */ }
    modal.hidden = true;
    if (ROUTES.login) navigate('login');
    else toast('Logged out. TODO: set ROUTES.login in script.js to redirect to the login page.');
  });

  /* ---------- Init ---------- */
  renderOverview();
  renderRows(SHIPMENTS);
})();
