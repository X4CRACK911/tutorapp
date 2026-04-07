/**
 * pages/home.js — Dynamic home page with rotation-aware featured teachers
 */
const HomePage = (() => {

  function render() {
    _renderStats();
    _renderFeaturedTeachers();
    _renderRecentPosts();
    _renderWhyCards();
    _renderAreaChips();
    _updateFabs();
    _updateFbBanner();
  }

  function _renderStats() {
    const s  = DataService.getPublicStats();
    const el = document.getElementById('home-stats');
    if (!el) return;
    el.innerHTML = `
      <div class="stat-card" onclick="UI.goPage('teachers')">
        <div class="stat-icon">👨‍🏫</div>
        <div class="stat-num">${s.totalTeachers}</div>
        <div class="stat-label">শিক্ষক</div>
      </div>
      <div class="stat-card" onclick="UI.goPage('posts')">
        <div class="stat-icon">📋</div>
        <div class="stat-num">${s.totalPosts}</div>
        <div class="stat-label">টিউশন পোস্ট</div>
      </div>
      <div class="stat-card" onclick="UI.goPage('posts')">
        <div class="stat-icon">🆕</div>
        <div class="stat-num">${s.activePosts}</div>
        <div class="stat-label">নতুন পোস্ট</div>
      </div>`;
  }

  function _renderFeaturedTeachers() {
    const el = document.getElementById('featured-teachers');
    if (!el) return;
    const cfg  = document.getElementById('featured-section-title');
    const meta = DataService.getAppMeta();
    if (cfg && meta.featuredTitle) cfg.textContent = meta.featuredTitle;

    // Use rotation-aware featured list (pinned first, then rotated)
    const teachers = DataService.getFeaturedTeachers();
    if (!teachers.length) {
      el.innerHTML = `<div style="padding:16px 20px;color:var(--gray-400);font-size:13px;">কোনো ফিচার্ড শিক্ষক নেই।</div>`;
      return;
    }
    el.innerHTML = teachers.map(t => TeacherCard.featured(t)).join('');
  }

  function _renderRecentPosts() {
    const el = document.getElementById('recent-posts');
    if (!el) return;
    const posts = DataService.getRecentPosts(3);
    if (!posts.length) {
      el.innerHTML = `<div style="padding:16px;color:var(--gray-400);font-size:13px;">কোনো পোস্ট নেই।</div>`;
      return;
    }
    el.innerHTML = posts.map(p => PostCard.compact(p)).join('');
  }

  function _renderWhyCards() {
    const el = document.getElementById('why-cards');
    if (!el) return;
    el.innerHTML = DataService.getWhyCards().map(c => `
      <div class="why-card">
        <div class="why-icon">${c.icon}</div>
        <div class="why-title">${c.title}</div>
        <div class="why-desc">${c.desc}</div>
      </div>`).join('');
  }

  function _renderAreaChips() {
    const el = document.getElementById('home-area-chips');
    if (!el) return;
    el.innerHTML = DataService.getAreas().map((area, i) => `
      <button class="area-chip${i === 0 ? ' active' : ''}"
        onclick="HomePage.selectArea(this, '${area}')">
        ${i === 0 ? '🗺️ ' : '📍 '}${area}
      </button>`).join('');
  }

  function _updateFabs() {
    const wa  = DataService.getWhatsApp();
    const fab = document.getElementById('wa-fab');
    if (fab) {
      if (wa) {
        fab.style.display = 'flex';
        fab.onclick = () => UI.openWhatsApp(wa, 'আমি টিউশনের ব্যাপারে যোগাযোগ করতে চাই।');
      } else {
        fab.style.display = 'none';
      }
    }
    const fb    = DataService.getFacebook();
    const fbFab = document.getElementById('fb-fab');
    if (fbFab) fbFab.style.display = fb ? 'flex' : 'none';
  }

  function _updateFbBanner() {
    const fb  = DataService.getFacebook();
    const el  = document.getElementById('fb-banner');
    if (!el) return;
    el.style.display = fb ? 'flex' : 'none';
  }

  function requestDeleteTeacher() {
    const waNum = DataService.getWhatsApp();
    if (!waNum) { UI.showToast('হোয়াটসঅ্যাপ নম্বর সেট করা নেই।'); return; }
    UI.openModal(`
      <div class="modal-handle"></div>
      <div style="text-align:center;padding:8px 0 12px;">
        <div style="font-size:36px;margin-bottom:8px;">👨‍🏫</div>
        <div style="font-size:15px;font-weight:600;color:var(--gray-800);margin-bottom:6px;">শিক্ষক ডেটা মুছে ফেলার অনুরোধ</div>
        <div style="font-size:13px;color:var(--gray-500);">আপনার শিক্ষক প্রোফাইল মুছে ফেলতে নিচের বাটনে ক্লিক করুন</div>
      </div>
      <div style="font-size:13px;color:var(--gray-600);background:var(--bg);border-radius:10px;padding:12px;margin:12px 0;line-height:1.6;">
        ⚠️ এই বাটনে ক্লিক করলে হোয়াটসঅ্যাপে অ্যাডমিনকে মুছে ফেলার অনুরোধ পাঠানো হবে।
      </div>
      <button class="modal-action-btn" style="background:#EF4444;"
        onclick="UI.openWhatsApp('${waNum}','আমার শিক্ষক প্রোফাইল মুছে দিন। অনুগ্রহ করে আমার নাম ও শিক্ষক আইডি যাচাই করে প্রোফাইলটি সরিয়ে দিন।'); UI.closeModalForce()">
        📩 WhatsApp-এ মুছে ফেলার অনুরোধ পাঠান
      </button>
      <button onclick="UI.closeModalForce()"
        style="width:100%;margin-top:10px;border:none;background:none;font-family:var(--font);font-size:14px;color:var(--gray-400);padding:10px;cursor:pointer;">
        বাতিল করুন
      </button>`);
  }

  function requestDeletePost() {
    const waNum = DataService.getWhatsApp();
    if (!waNum) { UI.showToast('হোয়াটসঅ্যাপ নম্বর সেট করা নেই।'); return; }
    UI.openModal(`
      <div class="modal-handle"></div>
      <div style="text-align:center;padding:8px 0 12px;">
        <div style="font-size:36px;margin-bottom:8px;">📋</div>
        <div style="font-size:15px;font-weight:600;color:var(--gray-800);margin-bottom:6px;">পোস্ট মুছে ফেলার অনুরোধ</div>
        <div style="font-size:13px;color:var(--gray-500);">আপনার টিউশন পোস্ট মুছে ফেলতে নিচের বাটনে ক্লিক করুন</div>
      </div>
      <div style="font-size:13px;color:var(--gray-600);background:var(--bg);border-radius:10px;padding:12px;margin:12px 0;line-height:1.6;">
        ⚠️ এই বাটনে ক্লিক করলে হোয়াটসঅ্যাপে অ্যাডমিনকে মুছে ফেলার অনুরোধ পাঠানো হবে।
      </div>
      <button class="modal-action-btn" style="background:#EF4444;"
        onclick="UI.openWhatsApp('${waNum}','আমার একটি টিউশন পোস্ট মুছে দিন।'); UI.closeModalForce()">
        📩 WhatsApp-এ মুছে ফেলার অনুরোধ পাঠান
      </button>
      <button onclick="UI.closeModalForce()"
        style="width:100%;margin-top:10px;border:none;background:none;font-family:var(--font);font-size:14px;color:var(--gray-400);padding:10px;cursor:pointer;">
        বাতিল করুন
      </button>`);
  }

  function openFacebook() {
    const url = DataService.getFacebook();
    if (url) window.open(url, '_blank');
    else UI.showToast('ফেসবুক গ্রুপের লিংক সেট করা নেই।');
  }

  function selectArea(btn, area) {
    document.querySelectorAll('.area-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    UI.goPage('teachers');
    TeachersPage.setArea(area);
  }

  function doSearch() {
    const q = document.getElementById('home-search')?.value?.trim();
    if (!q) return;
    UI.goPage('teachers');
    const el = document.getElementById('teacher-search');
    if (el) { el.value = q; TeachersPage.render(); }
  }

  return { render, openFacebook, selectArea, doSearch, requestDeleteTeacher, requestDeletePost };
})();
