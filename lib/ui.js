/**
 * lib/ui.js
 * ---------
 * UI utilities: toast, modal, navigation, WhatsApp.
 * No data logic here — only DOM helpers.
 */

const UI = (() => {

  // ─── Toast ───────────────────────────────────────────────────────────────────
  let _toastTimer;

  function showToast(msg, duration = 2800) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => el.classList.remove('show'), duration);
  }

  // ─── Modal ───────────────────────────────────────────────────────────────────
  function openModal(html) {
    const content = document.getElementById('modal-content');
    const overlay = document.getElementById('modal');
    if (!content || !overlay) return;
    content.innerHTML = html;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(e) {
    const overlay = document.getElementById('modal');
    if (!overlay) return;
    if (!e || e.target === overlay) {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function closeModalForce() {
    const overlay = document.getElementById('modal');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ─── Confirm dialog ──────────────────────────────────────────────────────────
  function confirm(msg, onYes) {
    openModal(`
      <div class="modal-handle"></div>
      <div style="text-align:center;padding:8px 0 16px;">
        <div style="font-size:32px;margin-bottom:12px;">⚠️</div>
        <div style="font-size:15px;font-weight:600;color:var(--gray-800);margin-bottom:8px;">${msg}</div>
      </div>
      <button class="submit-btn" style="background:#EF4444;"
        onclick="UI.closeModalForce(); (${onYes.toString()})();">
        হ্যাঁ, নিশ্চিত করুন
      </button>
      <button onclick="UI.closeModalForce()"
        style="width:100%;margin-top:10px;border:none;background:none;
          font-family:var(--font);font-size:14px;color:var(--gray-400);
          padding:10px;cursor:pointer;">
        বাতিল করুন
      </button>`);
  }

  // ─── Navigation ──────────────────────────────────────────────────────────────
  let _currentPage = 'home';
  let _prevPage = 'home';
  const _hideFabPages = new Set(['post', 'tutor', 'admin']);

  function goPage(page) {
    if (page && page !== _currentPage) _prevPage = _currentPage;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const pageEl = document.getElementById('page-' + page);
    if (pageEl) pageEl.classList.add('active');

    const navEl = document.getElementById('nav-' + page);
    if (navEl) navEl.classList.add('active');

    _currentPage = page;
    window.scrollTo(0, 0);

    const fab = document.getElementById('wa-fab');
    if (fab) fab.style.display = _hideFabPages.has(page) ? 'none' : 'flex';


  }

  function goBack() {
    const target = _prevPage && _prevPage !== _currentPage ? _prevPage : 'home';
    goPage(target);
  }

  function getCurrentPage() { return _currentPage; }

  // ─── WhatsApp ────────────────────────────────────────────────────────────────
  function openWhatsApp(phone, msg) {
    const number = phone.replace(/\D/g, '');
    const fullNumber = number.startsWith('880') ? number : '880' + number.replace(/^0/, '');
    const text = encodeURIComponent(msg || 'আমি টিউশনের ব্যাপারে যোগাযোগ করতে চাই।');
    window.open(`https://wa.me/${fullNumber}?text=${text}`, '_blank');
  }

  // ─── Filter chip helper ──────────────────────────────────────────────────────
  function activateChip(containerId, activeBtn) {
    document
      .querySelectorAll(`#${containerId} .filter-chip`)
      .forEach(c => c.classList.remove('active'));
    activeBtn.classList.add('active');
  }

  // ─── Empty state HTML ────────────────────────────────────────────────────────
  function emptyState(icon, title, sub) {
    return `
      <div class="empty-state">
        <div class="empty-icon">${icon}</div>
        <div class="empty-title">${title}</div>
        <div class="empty-sub">${sub}</div>
      </div>`;
  }

  // ─── Avatar HTML ─────────────────────────────────────────────────────────────
  function avatar(teacher, size = 56, fontSize = 22) {
    if (teacher.image) {
      return `<img src="${teacher.image}" alt="${teacher.name}"
        style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block;">`;
    }
    return `<div style="width:${size}px;height:${size}px;border-radius:50%;
      background:linear-gradient(135deg,var(--primary-light),var(--primary));
      display:flex;align-items:center;justify-content:center;
      font-size:${fontSize}px;color:#fff;font-weight:700;flex-shrink:0;">
      ${teacher.initial || teacher.name?.[0] || '?'}
    </div>`;
  }

  return {
    showToast, openModal, closeModal, closeModalForce, confirm,
    goPage, goBack, getCurrentPage, openWhatsApp,
    activateChip, emptyState, avatar
  };
})();
