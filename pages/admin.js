/**
 * pages/admin.js — v5
 * New: Lead Management, Enhanced Analytics Dashboard, Archive System
 */
const AdminPage = (() => {
  let _sec = 'overview', _tq = '', _pq = '', _rootId = 'admin-root';
  let _postJobFilter = 'সব', _postExpiredFilter = 'সব';
    let _leadStatusFilter = 'সব', _leadSourceFilter = 'সব', _leadQuery = '';
    let _archiveQuery = '';

  function boot(rootId) {
    _rootId = rootId || 'admin-root';
    if (!Auth.isLoggedIn()) { _renderLogin(); return; }
    _renderShell();
    showSection('overview');
  }

  function _root() { return document.getElementById(_rootId); }

  /* ── LOGIN ──────────────────────────────────────────────────────────────── */
  function _renderLogin() {
    const el = _root(); if (!el) return;
    el.innerHTML = `
    <div class="al-wrap">
      <div class="al-card">
        <div class="al-logo">📚</div>
        <div class="al-title">অ্যাডমিন লগইন</div>
        <div class="al-sub">মাদারীপুর টিউশন কন্ট্রোল প্যানেল</div>
        <div class="form-group" style="margin-top:24px;">
          <label class="form-label">ইউজারনেম</label>
          <input class="form-input" id="li-user" type="text" placeholder="admin" autocomplete="username">
        </div>
        <div class="form-group">
          <label class="form-label">পাসওয়ার্ড</label>
          <div style="position:relative;">
            <input class="form-input" id="li-pass" type="password" placeholder="••••••••"
              onkeydown="if(event.key==='Enter')AdminPage.doLogin()" autocomplete="current-password">
            <button onclick="var i=document.getElementById('li-pass');i.type=i.type==='password'?'text':'password';"
              style="position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:16px;padding:4px;">👁</button>
          </div>
        </div>
        <div id="li-err" style="display:none;background:#FEF2F2;color:#DC2626;border-radius:10px;
          padding:10px 14px;font-size:13px;margin-bottom:12px;text-align:center;">
          ❌ ইউজারনেম বা পাসওয়ার্ড ভুল
        </div>
        <button id="li-btn" class="submit-btn" onclick="AdminPage.doLogin()">🔓 লগইন করুন</button>
        <div style="text-align:center;margin-top:16px;">
          <a href="index.html" style="font-size:13px;color:var(--gray-400);text-decoration:none;">← মূল সাইটে যান</a>
        </div>
      </div>
    </div>`;
  }

  function doLogin() {
    const user = document.getElementById('li-user')?.value?.trim();
    const pass = document.getElementById('li-pass')?.value;
    const btn  = document.getElementById('li-btn');
    const err  = document.getElementById('li-err');
    if (!user || !pass) { UI.showToast('ইউজারনেম ও পাসওয়ার্ড দিন'); return; }
    if (btn) { btn.disabled=true; btn.textContent='⏳ যাচাই হচ্ছে...'; }
    setTimeout(() => {
      if (Auth.login(user, pass)) {
        _renderShell(); showSection('overview');
      } else {
        if (err) err.style.display='block';
        if (btn) { btn.disabled=false; btn.textContent='🔓 লগইন করুন'; }
        const passEl = document.getElementById('li-pass');
        if (passEl) passEl.value='';
      }
    }, 350);
  }

  function doLogout() {
    Auth.logout();
    UI.showToast('✅ লগআউট সফল');
    setTimeout(() => _renderLogin(), 300);
  }

  /* ── SHELL ──────────────────────────────────────────────────────────────── */
  function _renderShell() {
    const el = _root(); if (!el) return;
    const pt = DataService.getPendingTeachers().length;
    const pp = DataService.getPendingPosts().length;
    const pTotal = pt + pp;
    const newLeads = DataService.getAllLeads().filter(l=>l.status==='new').length;
    el.innerHTML = `
    <div class="adm-shell">
      <aside class="adm-sidebar" id="adm-sidebar" role="navigation" aria-label="Admin Navigation">
        <div class="adm-brand">
          <div class="adm-brand-icon">📚</div>
          <div>
            <div class="adm-brand-name">মাদারীপুর টিউশন</div>
            <div class="adm-brand-sub">অ্যাডমিন প্যানেল</div>
          </div>
        </div>
        <nav class="adm-nav">
          ${_navItem('overview',  '📊', 'ড্যাশবোর্ড')}
          ${_navItem('teachers',  '👨‍🏫', 'শিক্ষক ব্যবস্থাপনা')}
          ${_navItem('posts',     '📋', 'পোস্ট ব্যবস্থাপনা')}
          ${_navItem('archive',   '🗂️', 'আর্কাইভ')}
          ${_navItem('leads',     '📈', `লিড ম্যানেজমেন্ট${newLeads?` <span class="adm-badge">${newLeads}</span>`:''}`)}
          ${_navItem('requests',  '📥', `অনুরোধসমূহ${pTotal?` <span class="adm-badge">${pTotal}</span>`:''}`)}
          ${_navItem('settings',  '⚙️', 'সেটিংস')}
          ${_navItem('datatools', '💾', 'ডেটা টুলস')}
        </nav>
        <div class="adm-sidebar-footer">
          <a href="index.html" class="adm-site-link">🌐 মূল সাইট দেখুন</a>
          <button class="adm-logout-btn" onclick="AdminPage.doLogout()">🚪 লগআউট</button>
        </div>
      </aside>

      <header class="adm-topbar">
        <button class="adm-menu-btn" onclick="AdminPage.toggleSidebar()" aria-label="মেনু">
          <span>☰</span>
        </button>
        <div class="adm-topbar-title">📚 অ্যাডমিন</div>
        <div class="adm-topbar-right">
          ${(pTotal+newLeads) ? `<span class="adm-badge-pulse" title="${pTotal+newLeads} টি নতুন">${pTotal+newLeads}</span>` : '<span></span>'}
          <button class="adm-menu-btn" onclick="AdminPage.doLogout()" title="লগআউট" aria-label="লগআউট">
            <span>🚪</span>
          </button>
        </div>
      </header>

      <div class="adm-sidebar-overlay" id="adm-overlay" onclick="AdminPage.toggleSidebar()"></div>

      <main class="adm-main" id="adm-main">
        <div id="adm-section"></div>
      </main>
    </div>`;
  }

  function _navItem(sec, icon, label) {
    return `<button class="adm-nav-item" data-sec="${sec}" onclick="AdminPage.showSection('${sec}')" aria-label="${label}">
      <span class="adm-nav-icon">${icon}</span>
      <span class="adm-nav-label">${label}</span>
    </button>`;
  }

  function toggleSidebar() {
    const sidebar = document.getElementById('adm-sidebar');
    const overlay = document.getElementById('adm-overlay');
    if (!sidebar) return;
    const isOpen = sidebar.classList.toggle('open');
    if (overlay) overlay.classList.toggle('show', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function showSection(sec) {
    _sec = sec;
    document.querySelectorAll('.adm-nav-item').forEach(b => b.classList.toggle('active', b.dataset.sec===sec));
    const sidebar = document.getElementById('adm-sidebar');
    const overlay = document.getElementById('adm-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
    document.body.style.overflow = '';
    const el = document.getElementById('adm-section');
    if (!el) return;
    const main = document.getElementById('adm-main');
    if (main) main.scrollTop = 0;
    switch(sec) {
      case 'overview':  el.innerHTML = _buildOverview();  break;
      case 'teachers':  el.innerHTML = _buildTeachers();  break;
      case 'posts':     el.innerHTML = _buildPosts();     break;
      case 'archive':   el.innerHTML = _buildArchive();   break;
      case 'leads':     el.innerHTML = _buildLeads();     break;
      case 'requests':  el.innerHTML = _buildRequests();  break;
      case 'settings':  el.innerHTML = _buildSettings();  break;
      case 'datatools': el.innerHTML = _buildDataTools(); break;
    }
  }

  /* ── OVERVIEW (Analytics Dashboard) ─────────────────────────────────────── */
  function _buildOverview() {
    const s = DataService.getAdminStats(), bn = s.bn;
    const pTotal = s.pendingTeachers + s.pendingPosts;

    const _leadSourceLabel = {
      teacher_whatsapp:'শিক্ষক WhatsApp',
      teacher_apply:'শিক্ষক আবেদন',
      post_whatsapp:'পোস্ট WhatsApp',
      post_apply:'পোস্ট আবেদন',
      unknown:'অজানা'
    };

    const recentLeadsHtml = s.recentLeads.length ? `
    <div class="adm-recent-section">
      <div class="adm-recent-title">📈 সাম্প্রতিক লিড <span style="font-size:12px;color:var(--gray-400);font-weight:400;">(সর্বশেষ ${s.recentLeads.length}টি)</span></div>
      <div class="adm-recent-list">
        ${s.recentLeads.map(l=>`
        <div class="adm-recent-item lead-item" onclick="AdminPage.showSection('leads')">
          <div class="adm-recent-icon">${l.source==='teacher_whatsapp'||l.source==='teacher_apply'?'👨‍🏫':'📋'}</div>
          <div class="adm-recent-info">
            <div class="adm-recent-name">${l.teacherName||l.postTitle||'লিড #'+l.id}</div>
            <div class="adm-recent-meta">${_leadSourceLabel[l.source]||l.source} · <span class="lead-status-dot ${l.status}">${_leadStatusBn(l.status)}</span></div>
          </div>
          <div class="adm-recent-time">${_timeAgo(l.createdAt)}</div>
        </div>`).join('')}
      </div>
    </div>` : '';

    const recentTeachersHtml = s.recentTeachers.length ? `
    <div class="adm-recent-section">
      <div class="adm-recent-title">👨‍🏫 সাম্প্রতিক শিক্ষক</div>
      <div class="adm-recent-list">
        ${s.recentTeachers.map(t=>`
        <div class="adm-recent-item" onclick="AdminPage.openEditTeacher(${t.id})">
          <div class="adm-recent-icon">${t.initial||t.name[0]}</div>
          <div class="adm-recent-info">
            <div class="adm-recent-name">${t.name} <span class="admin-id-badge">#${t.id}</span></div>
            <div class="adm-recent-meta">📍 ${t.area} · ${(t.subjects||[]).slice(0,2).join(', ')}</div>
          </div>
          <div class="adm-recent-time">${_timeAgo(t.createdAt)}</div>
        </div>`).join('')}
      </div>
    </div>` : '';

    const recentPostsHtml = s.recentPosts.length ? `
    <div class="adm-recent-section">
      <div class="adm-recent-title">📋 সাম্প্রতিক পোস্ট</div>
      <div class="adm-recent-list">
        ${s.recentPosts.map(p=>`
        <div class="adm-recent-item" onclick="AdminPage.openEditPost(${p.id})">
          <div class="adm-recent-icon">📋</div>
          <div class="adm-recent-info">
            <div class="adm-recent-name">${p.title} <span class="admin-id-badge">#${p.id}</span></div>
            <div class="adm-recent-meta">📍 ${p.area} · ${p.cls}</div>
          </div>
          <div class="adm-recent-time">${_timeAgo(p.createdAt)}</div>
        </div>`).join('')}
      </div>
    </div>` : '';

    return `
    <div class="adm-section-head">
      <div>
        <h2 class="adm-section-title">📊 ড্যাশবোর্ড</h2>
        <div class="adm-section-sub">সার্বিক পরিসংখ্যান একনজরে</div>
      </div>
      <button class="adm-refresh-btn" onclick="AdminPage.showSection('overview')" title="রিফ্রেশ">🔄</button>
    </div>

    <!-- Main stats grid -->
    <div class="adm-stat-grid">
      <!-- Teacher Stats -->
      <div class="adm-stat-card green" onclick="AdminPage.showSection('teachers')">
        <div class="adm-stat-top"><span class="adm-stat-icon">👨‍🏫</span><span class="adm-stat-trend">↑</span></div>
        <div class="adm-stat-num">${bn(s.approvedTeachers)}</div>
        <div class="adm-stat-lbl">অনুমোদিত শিক্ষক</div>
        <div class="adm-stat-bar"><div class="adm-stat-bar-fill" style="width:${Math.min(100,s.approvedTeachers*5)}%"></div></div>
      </div>
      <div class="adm-stat-card amber" onclick="AdminPage.showSection('requests')">
        <div class="adm-stat-top"><span class="adm-stat-icon">⏳</span>${s.pendingTeachers?`<span class="adm-badge-sm">${bn(s.pendingTeachers)}</span>`:''}</div>
        <div class="adm-stat-num">${bn(s.pendingTeachers)}</div>
        <div class="adm-stat-lbl">পেন্ডিং শিক্ষক</div>
      </div>
      <div class="adm-stat-card purple" onclick="AdminPage.showSection('teachers')">
        <div class="adm-stat-top"><span class="adm-stat-icon">⭐</span></div>
        <div class="adm-stat-num">${bn(s.featuredTeachers)}</div>
        <div class="adm-stat-lbl">ফিচার্ড শিক্ষক</div>
      </div>
      <div class="adm-stat-card amber" onclick="AdminPage.showSection('teachers')">
        <div class="adm-stat-top"><span class="adm-stat-icon">✨</span></div>
        <div class="adm-stat-num">${bn(s.premiumTeachers)}</div>
        <div class="adm-stat-lbl">প্রিমিয়াম শিক্ষক</div>
      </div>
      <div class="adm-stat-card teal" onclick="AdminPage.showSection('teachers')">
        <div class="adm-stat-top"><span class="adm-stat-icon">✅</span></div>
        <div class="adm-stat-num">${bn(s.verifiedTeachers)}</div>
        <div class="adm-stat-lbl">যাচাইকৃত শিক্ষক</div>
      </div>

      <!-- Post Stats -->
      <div class="adm-stat-card blue" onclick="AdminPage.showSection('posts')">
        <div class="adm-stat-top"><span class="adm-stat-icon">📋</span><span class="adm-stat-trend">↑</span></div>
        <div class="adm-stat-num">${bn(s.approvedPosts)}</div>
        <div class="adm-stat-lbl">অনুমোদিত পোস্ট</div>
        <div class="adm-stat-bar"><div class="adm-stat-bar-fill" style="width:${Math.min(100,s.approvedPosts*5)}%"></div></div>
      </div>
      <div class="adm-stat-card amber" onclick="AdminPage.showSection('requests')">
        <div class="adm-stat-top"><span class="adm-stat-icon">📥</span>${s.pendingPosts?`<span class="adm-badge-sm">${bn(s.pendingPosts)}</span>`:''}</div>
        <div class="adm-stat-num">${bn(s.pendingPosts)}</div>
        <div class="adm-stat-lbl">পেন্ডিং পোস্ট</div>
      </div>
      <div class="adm-stat-card blue" onclick="AdminPage.showSection('posts');AdminPage._setPostFilter('jobStatus','assigned')">
        <div class="adm-stat-top"><span class="adm-stat-icon">👤</span></div>
        <div class="adm-stat-num">${bn(s.jobAssigned)}</div>
        <div class="adm-stat-lbl">নিযুক্ত পোস্ট</div>
      </div>
      <div class="adm-stat-card green" onclick="AdminPage.showSection('posts');AdminPage._setPostFilter('jobStatus','completed')">
        <div class="adm-stat-top"><span class="adm-stat-icon">✅</span></div>
        <div class="adm-stat-num">${bn(s.jobCompleted)}</div>
        <div class="adm-stat-lbl">সম্পন্ন পোস্ট</div>
      </div>
      <div class="adm-stat-card gray" onclick="AdminPage.showSection('archive')">
        <div class="adm-stat-top"><span class="adm-stat-icon">🗂️</span></div>
        <div class="adm-stat-num">${bn(s.archivedPosts)}</div>
        <div class="adm-stat-lbl">আর্কাইভড পোস্ট</div>
      </div>
      <div class="adm-stat-card gray" onclick="AdminPage.showSection('posts');AdminPage._setPostFilter('expired','only')">
        <div class="adm-stat-top"><span class="adm-stat-icon">⏳</span></div>
        <div class="adm-stat-num">${bn(s.expiredPosts)}</div>
        <div class="adm-stat-lbl">মেয়াদোত্তীর্ণ পোস্ট</div>
      </div>

      <!-- Lead Stats -->
      <div class="adm-stat-card orange" onclick="AdminPage.showSection('leads')">
        <div class="adm-stat-top"><span class="adm-stat-icon">📈</span>${s.newLeads?`<span class="adm-badge-sm">${bn(s.newLeads)}</span>`:''}</div>
        <div class="adm-stat-num">${bn(s.totalLeads)}</div>
        <div class="adm-stat-lbl">মোট লিড</div>
      </div>
      <div class="adm-stat-card green" onclick="AdminPage.showSection('leads');AdminPage._setLeadStatus('converted')">
        <div class="adm-stat-top"><span class="adm-stat-icon">✅</span></div>
        <div class="adm-stat-num">${bn(s.convertedLeads)}</div>
        <div class="adm-stat-lbl">সফল কনভারশন</div>
      </div>
    </div>

    <!-- Job status summary -->
    <div class="adm-job-summary">
      <div class="adm-job-summary-title">📋 পোস্টের কাজের অবস্থা</div>
      <div class="adm-job-stats">
        <div class="adm-job-stat pending-job" onclick="AdminPage.showSection('posts');AdminPage._setPostFilter('jobStatus','pending')">
          <div class="adm-job-num">${bn(s.jobPending)}</div>
          <div class="adm-job-lbl">⏳ অপেক্ষায়</div>
        </div>
        <div class="adm-job-stat assigned-job" onclick="AdminPage.showSection('posts');AdminPage._setPostFilter('jobStatus','assigned')">
          <div class="adm-job-num">${bn(s.jobAssigned)}</div>
          <div class="adm-job-lbl">👤 নিযুক্ত</div>
        </div>
        <div class="adm-job-stat completed-job" onclick="AdminPage.showSection('posts');AdminPage._setPostFilter('jobStatus','completed')">
          <div class="adm-job-num">${bn(s.jobCompleted)}</div>
          <div class="adm-job-lbl">✅ সম্পন্ন</div>
        </div>
        <div class="adm-job-stat expired-job" onclick="AdminPage.showSection('posts');AdminPage._setPostFilter('expired','only')">
          <div class="adm-job-num">${bn(s.expiredPosts)}</div>
          <div class="adm-job-lbl">⏳ মেয়াদোত্তীর্ণ</div>
        </div>
        <div class="adm-job-stat archived-job" onclick="AdminPage.showSection('archive')">
          <div class="adm-job-num">${bn(s.archivedPosts)}</div>
          <div class="adm-job-lbl">🗂️ আর্কাইভ</div>
        </div>
      </div>
    </div>

    ${pTotal > 0 ? `
    <div class="adm-alert-card" onclick="AdminPage.showSection('requests')">
      <div class="adm-alert-icon">🔔</div>
      <div>
        <div class="adm-alert-title">${bn(pTotal)} টি অনুরোধ অনুমোদনের অপেক্ষায়</div>
        <div class="adm-alert-sub">এখনই দেখুন এবং পদক্ষেপ নিন →</div>
      </div>
    </div>` : `
    <div class="adm-success-card">
      <div style="font-size:24px;margin-bottom:6px;">✅</div>
      <div style="font-weight:600;color:#065F46;">সব অনুরোধ প্রক্রিয়া করা হয়েছে</div>
      <div style="font-size:12px;color:#10B981;margin-top:2px;">কোনো পেন্ডিং অনুরোধ নেই</div>
    </div>`}

    ${s.newLeads > 0 ? `
    <div class="adm-alert-card lead-alert" onclick="AdminPage.showSection('leads')">
      <div class="adm-alert-icon">📈</div>
      <div>
        <div class="adm-alert-title">${bn(s.newLeads)} টি নতুন লিড আছে</div>
        <div class="adm-alert-sub">লিড ম্যানেজমেন্টে যান →</div>
      </div>
    </div>` : ''}

    ${recentLeadsHtml}
    ${recentTeachersHtml}
    ${recentPostsHtml}

    <div class="adm-quick-actions">
      <div class="adm-quick-title">⚡ দ্রুত পদক্ষেপ</div>
      <div class="adm-quick-grid">
        <button class="adm-quick-btn" onclick="AdminPage.showSection('teachers');setTimeout(()=>AdminPage.openAddTeacher(),100)">➕ নতুন শিক্ষক</button>
        <button class="adm-quick-btn" onclick="AdminPage.showSection('posts');setTimeout(()=>AdminPage.openAddPost(),100)">➕ নতুন পোস্ট</button>
        <button class="adm-quick-btn" onclick="AdminPage.showSection('leads')">📈 লিড দেখুন</button>
        <button class="adm-quick-btn" onclick="AdminPage.showSection('archive')">🗂️ আর্কাইভ</button>
        <button class="adm-quick-btn" onclick="AdminPage.showSection('requests')">📥 অনুরোধ দেখুন</button>
        <button class="adm-quick-btn" onclick="AdminPage.showSection('settings')">⚙️ সেটিংস</button>
      </div>
    </div>`;
  }

  /* ── TEACHERS ───────────────────────────────────────────────────────────── */
  function _buildTeachers() {
    const teachers = DataService.getApprovedTeachers().filter(t => {
      if (!_tq) return true;
      return [t.name,t.area,...(t.subjects||[])].join(' ').toLowerCase().includes(_tq.toLowerCase());
    });
    const pinned = teachers.filter(t=>t.pinnedToTop);
    const rest   = teachers.filter(t=>!t.pinnedToTop);
    const sorted = [...pinned, ...rest];
    const bn = n => String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
    return `
    <div class="adm-section-head">
      <div>
        <h2 class="adm-section-title">👨‍🏫 শিক্ষক ব্যবস্থাপনা</h2>
        <div class="adm-section-sub">${bn(sorted.length)} জন শিক্ষক · ${bn(pinned.length)} জন পিন করা</div>
      </div>
      <button class="adm-add-btn" onclick="AdminPage.openAddTeacher()">➕ নতুন শিক্ষক</button>
    </div>
    <div class="adm-toolbar">
      <div class="adm-search-wrap">
        <span>🔍</span>
        <input class="adm-search" placeholder="নাম, এলাকা বা বিষয়..." value="${_tq}"
          oninput="AdminPage._setTQ(this.value)" aria-label="শিক্ষক খুঁজুন">
        ${_tq?`<button onclick="AdminPage._setTQ('')" class="adm-clear-btn" aria-label="মুছুন">✕</button>`:''}
      </div>
      <div class="adm-count">${bn(sorted.length)} জন</div>
    </div>
    ${!sorted.length ? UI.emptyState('👨‍🏫','কোনো শিক্ষক নেই','নতুন শিক্ষক যোগ করুন') : `
    <div class="adm-card-list">
      ${sorted.map(t => `
      <div class="adm-item-card${t.pinnedToTop?' pinned-card':''}">
        <div class="adm-item-left">
          ${t.image?`<img src="${t.image}" class="adm-avatar-img" alt="${t.name}">`:`<div class="adm-avatar-circle">${t.initial||t.name[0]}</div>`}
          <div class="adm-item-info">
            <div class="adm-item-name">
              ${t.pinnedToTop?'<span class="pin-indicator" title="পিন করা">📌</span> ':''}
              ${t.name}
              ${t.featured?' <span title="ফিচার্ড">⭐</span>':''}
              ${t.isVerified?' <span title="ভেরিফাইড" style="color:#10B981;">✅</span>':''}
              ${t.isPremium?' <span title="প্রিমিয়াম বুস্ট" style="color:#F59E0B;">✨</span>':''}
              <span class="admin-id-badge">#${t.id}</span>
            </div>
            <div class="adm-item-meta">📍 ${t.area} · ${(t.subjects||[]).slice(0,2).join(', ')}</div>
            <div class="adm-item-meta">🎓 ${t.qual||'—'} · 💰 ${t.fee||'—'}/মাস</div>
            <div class="adm-badge-row">
              <span class="avail-badge ${t.avail?'available':'busy'}">${t.avail?'✅ পড়াচ্ছেন':'⛔ ব্যস্ত'}</span>
              <span class="adm-version-tag">${t.version}</span>
              <span class="tier-badge ${t.isPremium?'premium':'free'}">${t.isPremium?'✨ বুস্টেড':'ফ্রি'}</span>
            </div>
          </div>
        </div>
        <div class="adm-item-actions">
          <button class="adm-action-btn edit" onclick="AdminPage.openEditTeacher(${t.id})" title="সম্পাদনা">✏️</button>
          <button class="adm-action-btn ${t.pinnedToTop?'pinned':'info'}" onclick="AdminPage.togglePin(${t.id})" title="${t.pinnedToTop?'আনপিন':'পিন করুন'}">📌</button>
          <button class="adm-action-btn ${t.isVerified?'success':'info'}" onclick="AdminPage.toggleVerified(${t.id})" title="${t.isVerified?'আনভেরিফাই':'ভেরিফাই করুন'}">✅</button>
          <button class="adm-action-btn ${t.isPremium?'warn':'info'}" onclick="AdminPage.togglePremium(${t.id})" title="${t.isPremium?'বুস্ট সরান':'প্রিমিয়াম বুস্ট'}">✨</button>
          <button class="adm-action-btn ${t.featured?'warn':'info'}" onclick="AdminPage.toggleFeatured(${t.id})" title="${t.featured?'আনফিচার':'ফিচার করুন'}">⭐</button>
          <button class="adm-action-btn ${t.avail?'info':'success'}" onclick="AdminPage.toggleAvail(${t.id})" title="${t.avail?'ব্যস্ত করুন':'সক্রিয় করুন'}">${t.avail?'⏸':'▶'}</button>
          <button class="adm-action-btn danger" onclick="AdminPage.deleteTeacher(${t.id})" title="মুছুন">🗑️</button>
        </div>
      </div>`).join('')}
    </div>`}`;
  }

  /* ── POSTS ──────────────────────────────────────────────────────────────── */
  function _buildPosts() {
    let posts = DataService.filterPosts({
      query: _pq,
      jobStatus: _postJobFilter,
      expired: _postExpiredFilter,
      archived: 'no' // Explicitly exclude archived posts from this view
    });
    const bn = n => String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
    const s = DataService.getAdminStats();
    const jobStatusLabel = {pending:'অপেক্ষায়',assigned:'নিযুক্ত',completed:'সম্পন্ন'};
    const jobStatusClass = {pending:'job-pending',assigned:'job-assigned',completed:'job-completed'};
    return `
    <div class="adm-section-head">
      <div>
        <h2 class="adm-section-title">📋 পোস্ট ব্যবস্থাপনা</h2>
        <div class="adm-section-sub">${bn(posts.length)} টি পোস্ট</div>
      </div>
      <button class="adm-add-btn" onclick="AdminPage.openAddPost()">➕ নতুন পোস্ট</button>
    </div>

    <div class="adm-job-filter-tabs">
      ${[
        {key:'সব', label:'সব', count: s.approvedPosts},
        {key:'pending', label:'⏳ অপেক্ষায়', count: s.jobPending},
        {key:'assigned', label:'👤 নিযুক্ত', count: s.jobAssigned},
        {key:'completed', label:'✅ সম্পন্ন', count: s.jobCompleted},
        {key:'only', label:' মেয়াদোত্তীর্ণ', count: s.expiredPosts, filterKey: 'expired'}
      ].map(f=>`
        <button class="adm-job-filter-btn${(_postJobFilter===f.key && !f.filterKey) || (_postExpiredFilter===f.key && f.filterKey==='expired') ?' active':''}"
          onclick="AdminPage._setPostFilter('${f.filterKey||'jobStatus'}','${f.key}')">
          ${f.label} <span class="adm-job-filter-count">${bn(f.count)}</span>
        </button>
      `).join('')}
    </div>

    <div class="adm-toolbar">
      <div class="adm-search-wrap">
        <span>🔍</span>
        <input class="adm-search" placeholder="শিরোনাম, এলাকা বা বিষয়..." value="${_pq}"
          oninput="AdminPage._setPQ(this.value)" aria-label="পোস্ট খুঁজুন">
        ${_pq?`<button onclick="AdminPage._setPQ('')" class="adm-clear-btn">✕</button>`:''}
      </div>
      <div class="adm-count">${bn(posts.length)} টি</div>
    </div>
    ${!posts.length ? UI.emptyState('📋','কোনো পোস্ট নেই','ফিল্টার পরিবর্তন করুন বা নতুন পোস্ট যোগ করুন') : `
    <div class="adm-card-list">
      ${posts.map(p => {
        const js = p.jobStatus || 'pending';
        return `
      <div class="adm-item-card post-job-card ${jobStatusClass[js]||''}">
        <div class="adm-item-left" style="align-items:flex-start;">
          <div class="adm-post-icon">${js==='completed'?'✅':js==='assigned'?'👤':'📋'}</div>
          <div class="adm-item-info">
            <div class="adm-item-name">${p.title} <span class="admin-id-badge">#${p.id}</span></div>
            <div class="adm-item-meta">📍 ${p.area} · 📚 ${p.cls} · 🎓 ${p.version}</div>
            <div class="adm-item-meta">✏️ ${p.subject} · 💰 ${p.budget} · 📅 ${p.days||'—'}</div>
            ${p.contact?`<div class="adm-item-meta" style="color:var(--primary);font-weight:600;">📞 ${p.contact}</div>`:''}
            <div class="adm-badge-row">
              <span class="job-status-badge ${jobStatusClass[js]}">${jobStatusLabel[js]||'অপেক্ষায়'}</span>
              <span class="adm-version-tag">⏰ ${p.date}</span>
            </div>
          </div>
        </div>
        <div class="adm-item-actions">
          <button class="adm-action-btn edit" onclick="AdminPage.openEditPost(${p.id})" title="সম্পাদনা">✏️</button>
          ${js !== 'assigned' ? `<button class="adm-action-btn info" onclick="AdminPage.setJobStatus(${p.id},'assigned')" title="নিযুক্ত চিহ্নিত করুন">👤</button>` : ''}
          ${js !== 'completed' ? `<button class="adm-action-btn success" onclick="AdminPage.markCompleted(${p.id})" title="সম্পন্ন চিহ্নিত করুন">✅</button>` : `<button class="adm-action-btn warn" onclick="AdminPage.setJobStatus(${p.id},'pending')" title="পেন্ডিং-এ ফেরান">↩️</button>`}
          ${p.isExpired ? `<button class="adm-action-btn success" onclick="AdminPage.renewPost(${p.id})" title="রিনিউ করুন">♻️</button>` : `<button class="adm-action-btn warn" onclick="AdminPage.expirePost(${p.id})" title="মেয়াদোত্তীর্ণ চিহ্নিত করুন">⏳</button>`}
          <button class="adm-action-btn info" onclick="AdminPage.archivePost(${p.id})" title="আর্কাইভ করুন">🗂️</button>
          <button class="adm-action-btn danger" onclick="AdminPage.deletePost(${p.id})" title="মুছুন">🗑️</button>
        </div>
      </div>`;
      }).join('')}
    </div>`}`;
  }

  /* ── ARCHIVE ────────────────────────────────────────────────────────────── */
  function _buildArchive() {
    let posts = DataService.filterPosts({
      query: _archiveQuery,
      archived: 'only' // Explicitly show only archived posts
    });
    const bn = n => String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
    const jobStatusLabel = {pending:'অপেক্ষায়',assigned:'নিযুক্ত',completed:'সম্পন্ন'};
    const jobStatusClass = {pending:'job-pending',assigned:'job-assigned',completed:'job-completed'};
    return `
    <div class="adm-section-head">
      <div>
        <h2 class="adm-section-title">🗂️ আর্কাইভ</h2>
        <div class="adm-section-sub">${bn(posts.length)} টি আর্কাইভড পোস্ট — পাবলিক লিস্টে দেখা যাচ্ছে না</div>
      </div>
    </div>

    <div class="adm-archive-notice">
      <span>ℹ️</span>
      <span>আর্কাইভড পোস্ট পাবলিক ওয়েবসাইটে দেখা যায় না। সম্পন্ন বা পুরনো টিউশন এখানে সংরক্ষণ করুন। প্রয়োজনে পুনরায় সক্রিয় করা যাবে।</span>
    </div>

    <div class="adm-toolbar">
      <div class="adm-search-wrap">
        <span>🔍</span>
        <input class="adm-search" placeholder="শিরোনাম, এলাকা বা বিষয়..." value="${_archiveQuery}"
          oninput="AdminPage._setArchiveQ(this.value)" aria-label="আর্কাইভ খুঁজুন">
        ${_archiveQuery?`<button onclick="AdminPage._setArchiveQ('')" class="adm-clear-btn">✕</button>`:''}
      </div>
      <div class="adm-count">${bn(posts.length)} টি</div>
    </div>

    ${!posts.length ? UI.emptyState('🗂️','কোনো আর্কাইভড পোস্ট নেই','পোস্ট ব্যবস্থাপনা থেকে পোস্ট আর্কাইভ করুন') : `
    <div class="adm-card-list">
      ${posts.map(p => {
        const js = p.jobStatus || 'pending';
        return `
      <div class="adm-item-card archived-card">
        <div class="adm-item-left" style="align-items:flex-start;">
          <div class="adm-post-icon" style="opacity:0.6;">🗂️</div>
          <div class="adm-item-info">
            <div class="adm-item-name">${p.title} <span class="admin-id-badge">#${p.id}</span> <span class="archive-badge">আর্কাইভড</span></div>
            <div class="adm-item-meta">📍 ${p.area} · 📚 ${p.cls} · 🎓 ${p.version}</div>
            <div class="adm-item-meta">✏️ ${p.subject} · 💰 ${p.budget}</div>
            ${p.contact?`<div class="adm-item-meta" style="color:var(--primary);">📞 ${p.contact}</div>`:''}
            <div class="adm-badge-row">
              <span class="job-status-badge ${jobStatusClass[js]}">${jobStatusLabel[js]||'অপেক্ষায়'}</span>
              <span class="adm-version-tag">📅 ${p.date}</span>
            </div>
          </div>
        </div>
        <div class="adm-item-actions">
          <button class="adm-action-btn success" onclick="AdminPage.unarchivePost(${p.id})" title="পুনরায় সক্রিয় করুন">♻️</button>
          <button class="adm-action-btn edit" onclick="AdminPage.openEditPost(${p.id})" title="সম্পাদনা">✏️</button>
          <button class="adm-action-btn danger" onclick="AdminPage.deletePost(${p.id})" title="স্থায়ীভাবে মুছুন">🗑️</button>
        </div>
      </div>`;
      }).join('')}
    </div>`}`;
  }

  /* ── LEADS ──────────────────────────────────────────────────────────────── */
  function _buildLeads() {
    const leads = DataService.filterLeads({
      status: _leadStatusFilter !== 'সব' ? _leadStatusFilter : undefined,
      source: _leadSourceFilter !== 'সব' ? _leadSourceFilter : undefined,
      query: _leadQuery || undefined
    });
    const allLeads = DataService.getAllLeads();
    const bn = n => String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');

    const newCount = allLeads.filter(l=>l.status==='new').length;
    const contactedCount = allLeads.filter(l=>l.status==='contacted').length;
    const convertedCount = allLeads.filter(l=>l.status==='converted').length;
    const closedCount = allLeads.filter(l=>l.status==='closed').length;

    const sourceLabel = {
      teacher_whatsapp:'👨‍🏫 শিক্ষক WA',
      teacher_apply:'👨‍🏫 শিক্ষক আবেদন',
      post_whatsapp:'📋 পোস্ট WA',
      post_apply:'📋 পোস্ট আবেদন',
      unknown:'❓ অজানা'
    };
    const sourceClass = {
      teacher_whatsapp:'lead-src-teacher',
      teacher_apply:'lead-src-teacher',
      post_whatsapp:'lead-src-post',
      post_apply:'lead-src-post',
      unknown:'lead-src-unknown'
    };

    return `
    <div class="adm-section-head">
      <div>
        <h2 class="adm-section-title">📈 লিড ম্যানেজমেন্ট</h2>
        <div class="adm-section-sub">মোট ${bn(allLeads.length)} টি লিড · ${bn(newCount)} টি নতুন</div>
      </div>
    </div>

    <!-- Lead stats mini -->
    <div class="adm-lead-stats">
      <div class="adm-lead-stat new" onclick="AdminPage._setLeadStatus('new')">
        <div class="adm-lead-stat-num">${bn(newCount)}</div>
        <div class="adm-lead-stat-lbl">🆕 নতুন</div>
      </div>
      <div class="adm-lead-stat contacted" onclick="AdminPage._setLeadStatus('contacted')">
        <div class="adm-lead-stat-num">${bn(contactedCount)}</div>
        <div class="adm-lead-stat-lbl">📞 যোগাযোগ হয়েছে</div>
      </div>
      <div class="adm-lead-stat converted" onclick="AdminPage._setLeadStatus('converted')">
        <div class="adm-lead-stat-num">${bn(convertedCount)}</div>
        <div class="adm-lead-stat-lbl">✅ কনভার্টেড</div>
      </div>
      <div class="adm-lead-stat closed" onclick="AdminPage._setLeadStatus('closed')">
        <div class="adm-lead-stat-num">${bn(closedCount)}</div>
        <div class="adm-lead-stat-lbl">🔒 বন্ধ</div>
      </div>
    </div>

    <!-- Filters -->
    <div class="adm-lead-filters">
      <div class="adm-search-wrap" style="flex:1;">
        <span>🔍</span>
        <input class="adm-search" placeholder="শিক্ষক, পোস্ট বা এলাকা..." value="${_leadQuery}"
          oninput="AdminPage._setLeadQuery(this.value)">
        ${_leadQuery?`<button onclick="AdminPage._setLeadQuery('')" class="adm-clear-btn">✕</button>`:''}
      </div>
      <select class="adm-filter-select" onchange="AdminPage._setLeadStatus(this.value)">
        <option value="সব"${_leadStatusFilter==='সব'?' selected':''}>সব স্ট্যাটাস</option>
        <option value="new"${_leadStatusFilter==='new'?' selected':''}>🆕 নতুন</option>
        <option value="contacted"${_leadStatusFilter==='contacted'?' selected':''}>📞 যোগাযোগ হয়েছে</option>
        <option value="converted"${_leadStatusFilter==='converted'?' selected':''}>✅ কনভার্টেড</option>
        <option value="closed"${_leadStatusFilter==='closed'?' selected':''}>🔒 বন্ধ</option>
      </select>
      <select class="adm-filter-select" onchange="AdminPage._setLeadSource(this.value)">
        <option value="সব"${_leadSourceFilter==='সব'?' selected':''}>সব সোর্স</option>
        <option value="teacher_whatsapp"${_leadSourceFilter==='teacher_whatsapp'?' selected':''}>👨‍🏫 শিক্ষক WhatsApp</option>
        <option value="teacher_apply"${_leadSourceFilter==='teacher_apply'?' selected':''}>👨‍🏫 শিক্ষক আবেদন</option>
        <option value="post_whatsapp"${_leadSourceFilter==='post_whatsapp'?' selected':''}>📋 পোস্ট WhatsApp</option>
        <option value="post_apply"${_leadSourceFilter==='post_apply'?' selected':''}>📋 পোস্ট আবেদন</option>
      </select>
    </div>

    <div class="adm-count" style="margin:8px 0;">${bn(leads.length)} টি লিড</div>

    ${!leads.length ? UI.emptyState('📈','কোনো লিড নেই','যখন কেউ শিক্ষকের WhatsApp বা পোস্টে আবেদন করবে, লিড এখানে দেখাবে') : `
    <div class="adm-card-list">
      ${leads.map(l => `
      <div class="adm-item-card lead-card">
        <div class="adm-item-left" style="align-items:flex-start;">
          <div class="adm-post-icon">${l.source==='teacher_whatsapp'||l.source==='teacher_apply'?'👨‍🏫':'📋'}</div>
          <div class="adm-item-info">
            <div class="adm-item-name">
              ${l.teacherName||l.postTitle||'লিড'} <span class="admin-id-badge">#${l.id}</span>
            </div>
            <div class="adm-item-meta">
              <span class="lead-source-badge ${sourceClass[l.source]||''}">${sourceLabel[l.source]||l.source}</span>
              ${l.area?`· 📍 ${l.area}`:''}
              ${l.contact?`· 📞 ${l.contact}`:''}
            </div>
            <div class="adm-item-meta">🕐 ${_timeAgo(l.createdAt)}</div>
            ${l.note?`<div class="adm-item-meta" style="color:var(--gray-600);font-style:italic;">💬 ${_esc(l.note)}</div>`:''}
            <div class="adm-badge-row">
              <span class="lead-status-badge ${l.status}">${_leadStatusBn(l.status)}</span>
            </div>
          </div>
        </div>
        <div class="adm-item-actions" style="flex-wrap:wrap;gap:4px;">
          <select class="adm-lead-status-select" onchange="AdminPage.updateLeadStatus(${l.id},this.value)" title="স্ট্যাটাস পরিবর্তন করুন">
            <option value="new"${l.status==='new'?' selected':''}>🆕 নতুন</option>
            <option value="contacted"${l.status==='contacted'?' selected':''}>📞 যোগাযোগ</option>
            <option value="converted"${l.status==='converted'?' selected':''}>✅ কনভার্টেড</option>
            <option value="closed"${l.status==='closed'?' selected':''}>🔒 বন্ধ</option>
          </select>
          <button class="adm-action-btn edit" onclick="AdminPage.openLeadNote(${l.id})" title="নোট যোগ করুন">📝</button>
          <button class="adm-action-btn danger" onclick="AdminPage.deleteLead(${l.id})" title="মুছুন">🗑️</button>
        </div>
      </div>`).join('')}
    </div>`}`;
  }

  /* ── REQUESTS ───────────────────────────────────────────────────────────── */
  function _buildRequests() {
    const pt = DataService.getPendingTeachers();
    const pp = DataService.getPendingPosts();
    const bn = n => String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
    return `
    <div class="adm-section-head">
      <div>
        <h2 class="adm-section-title">📥 অনুরোধসমূহ</h2>
        <div class="adm-section-sub">${bn(pt.length+pp.length)} টি পেন্ডিং</div>
      </div>
    </div>

    <div class="adm-req-tabs">
      <button class="adm-req-tab active" onclick="AdminPage._switchReqTab(this,'req-teachers')">
        👨‍🏫 শিক্ষক ${pt.length?`<span class="adm-badge">${bn(pt.length)}</span>`:''}
      </button>
      <button class="adm-req-tab" onclick="AdminPage._switchReqTab(this,'req-posts')">
        📋 পোস্ট ${pp.length?`<span class="adm-badge">${bn(pp.length)}</span>`:''}
      </button>
    </div>

    <div id="req-teachers" class="adm-req-panel">
      ${!pt.length ? `<div class="adm-empty-inline">✅ কোনো পেন্ডিং শিক্ষক অনুরোধ নেই</div>` :
        pt.map(t => `
        <div class="adm-req-card">
          <div class="adm-req-top">
            ${t.image?`<img src="${t.image}" class="adm-avatar-img" alt="${t.name}">`:`<div class="adm-avatar-circle">${t.initial||t.name[0]}</div>`}
            <div class="adm-item-info">
              <div class="adm-item-name">${t.name}</div>
              <div class="adm-item-meta">📍 ${t.area} · 📖 ${t.version}</div>
              <div class="adm-item-meta">📚 ${(t.subjects||[]).join(', ')}</div>
              <div class="adm-item-meta">🎓 ${t.qual||'—'} · ⏰ ${t.exp||'—'}</div>
              ${t.whatsapp?`<div class="adm-item-meta wa-highlight">📱 WhatsApp: ${t.whatsapp}</div>`:''}
              ${t.bio?`<div class="adm-item-meta" style="font-style:italic;">💬 ${t.bio}</div>`:''}
            </div>
          </div>
          <div class="adm-req-btns">
            <button class="req-btn approve" onclick="AdminPage.approveTeacher(${t.id})">✅ অনুমোদন</button>
            <button class="req-btn edit"    onclick="AdminPage.openEditTeacherReq(${t.id})">✏️ সম্পাদনা</button>
            <button class="req-btn reject"  onclick="AdminPage.rejectTeacher(${t.id})">❌ প্রত্যাখ্যান</button>
            <button class="req-btn delete"  onclick="AdminPage.deleteTeacherReq(${t.id})">🗑️ মুছুন</button>
          </div>
        </div>`).join('')}
    </div>

    <div id="req-posts" class="adm-req-panel" style="display:none;">
      ${!pp.length ? `<div class="adm-empty-inline">✅ কোনো পেন্ডিং পোস্ট অনুরোধ নেই</div>` :
        pp.map(p => `
        <div class="adm-req-card">
          <div class="adm-req-top" style="align-items:flex-start;">
            <div class="adm-post-icon" style="flex-shrink:0;">📋</div>
            <div class="adm-item-info">
              <div class="adm-item-name">${p.title}</div>
              <div class="adm-item-meta">📍 ${p.area} · 📚 ${p.cls} · 🎓 ${p.version}</div>
              <div class="adm-item-meta">✏️ ${p.subject} · 💰 ${p.budget} · 📅 ${p.days||'—'}</div>
              ${p.contact?`<div class="adm-item-meta wa-highlight">📞 ${p.contact}</div>`:''}
              ${p.studentName?`<div class="adm-item-meta">👤 ${p.studentName}</div>`:''}
              ${p.note?`<div class="adm-item-meta" style="font-style:italic;">💬 ${p.note}</div>`:''}
            </div>
          </div>
          <div class="adm-req-btns">
            <button class="req-btn approve" onclick="AdminPage.approvePost(${p.id})">✅ অনুমোদন</button>
            <button class="req-btn edit"    onclick="AdminPage.openEditPostReq(${p.id})">✏️ সম্পাদনা</button>
            <button class="req-btn reject"  onclick="AdminPage.rejectPost(${p.id})">❌ প্রত্যাখ্যান</button>
            <button class="req-btn delete"  onclick="AdminPage.deletePostReq(${p.id})">🗑️ মুছুন</button>
          </div>
        </div>`).join('')}
    </div>`;
  }

  function _switchReqTab(btn, panelId) {
    document.querySelectorAll('.adm-req-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.adm-req-panel').forEach(p => p.style.display='none');
    const panel = document.getElementById(panelId);
    if (panel) panel.style.display='block';
  }

  /* ── SETTINGS ───────────────────────────────────────────────────────────── */
  function _buildSettings() {
    const app = DataService.getAppMeta();
    return `
    <div class="adm-section-head">
      <div><h2 class="adm-section-title">⚙️ সাইট সেটিংস</h2></div>
    </div>
    <div class="adm-settings-grid">
      <div class="adm-settings-card">
        <div class="adm-settings-card-title">🌐 সাধারণ তথ্য</div>
        <div class="form-group">
          <label class="form-label">সাইটের নাম</label>
          <input class="form-input" id="cfg-name" value="${_esc(app.name||'')}">
        </div>
        <div class="form-group">
          <label class="form-label">সাবটাইটেল</label>
          <input class="form-input" id="cfg-sub" value="${_esc(app.subtitle||'')}">
        </div>
        <div class="form-group">
          <label class="form-label">হিরো শিরোনাম</label>
          <input class="form-input" id="cfg-hero" value="${_esc(app.heroTitle||'')}">
        </div>
        <div class="form-group">
          <label class="form-label">হিরো সাবটাইটেল</label>
          <textarea class="form-input" id="cfg-herosub" rows="2">${_esc(app.heroSubtitle||'')}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">ফিচার্ড সেকশন শিরোনাম</label>
          <input class="form-input" id="cfg-feat" value="${_esc(app.featuredTitle||'ফিচার্ড শিক্ষক')}">
        </div>
      </div>
      <div class="adm-settings-card">
        <div class="adm-settings-card-title">📱 যোগাযোগ</div>
        <div class="form-group">
          <label class="form-label">হোয়াটসঅ্যাপ নম্বর</label>
          <input class="form-input" id="cfg-wa" value="${_esc(app.whatsapp||'')}" type="tel" placeholder="01XXXXXXXXX">
          <div class="form-helper">WhatsApp FAB বাটন এই নম্বরে যাবে</div>
        </div>
        <div class="form-group">
          <label class="form-label">ফেসবুক গ্রুপ URL</label>
          <input class="form-input" id="cfg-fb" value="${_esc(app.facebook||'')}" type="url" placeholder="https://facebook.com/groups/...">
          <div class="form-helper">Facebook FAB বাটন ও ব্যানার এই লিংকে যাবে</div>
        </div>
      </div>
    </div>

    <div class="adm-settings-card adm-email-card">
      <div class="adm-settings-card-title">📧 ইমেইল নোটিফিকেশন সেটিংস</div>
      <div class="adm-email-notice">
        <strong>কীভাবে সেটআপ করবেন:</strong><br>
        ১. <a href="https://web3forms.com" target="_blank" rel="noopener">web3forms.com</a> এ যান<br>
        ২. আপনার ইমেইল দিয়ে বিনামূল্যে Access Key তৈরি করুন<br>
        ৩. নিচে Key এবং ইমেইল বসান এবং সেভ করুন
      </div>
      <div class="form-group">
        <label class="form-label">Web3Forms Access Key <span style="color:#EF4444;">*</span></label>
        <input class="form-input" id="cfg-emailkey" value="${_esc(app.web3formsKey||'')}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx">
      </div>
      <div class="form-group">
        <label class="form-label">অ্যাডমিন ইমেইল ঠিকানা</label>
        <input class="form-input" id="cfg-adminemail" value="${_esc(app.adminEmail||'')}" type="email" placeholder="admin@example.com">
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:4px;">
        <button class="submit-btn" style="flex:1;max-width:200px;" onclick="AdminPage.saveSettings()">💾 সেটিংস সেভ করুন</button>
        <button class="adm-test-email-btn" onclick="AdminPage.testEmail()">📧 টেস্ট ইমেইল পাঠান</button>
      </div>
    </div>`;
  }

  function saveSettings() {
    DataService.updateConfig({ app: {
      name:          document.getElementById('cfg-name')?.value||'',
      subtitle:      document.getElementById('cfg-sub')?.value||'',
      heroTitle:     document.getElementById('cfg-hero')?.value||'',
      heroSubtitle:  document.getElementById('cfg-herosub')?.value||'',
      featuredTitle: document.getElementById('cfg-feat')?.value||'',
      whatsapp:      document.getElementById('cfg-wa')?.value||'',
      facebook:      document.getElementById('cfg-fb')?.value||'',
      web3formsKey:  document.getElementById('cfg-emailkey')?.value?.trim()||'',
      adminEmail:    document.getElementById('cfg-adminemail')?.value?.trim()||'',
    }});
    UI.showToast('✅ সেটিংস সেভ হয়েছে');
  }

  async function testEmail() {
    if (typeof EmailService === 'undefined' || !EmailService.isConfigured()) {
      UI.showToast('❌ Web3Forms Key সেভ করুন আগে');
      return;
    }
    UI.showToast('⏳ টেস্ট ইমেইল পাঠানো হচ্ছে...');
    const ok = await EmailService.notifyPostRequest({
      title: 'টেস্ট পোস্ট', cls: '৯ম', subject: 'গণিত', area: 'সদর',
      version: 'বাংলা', budget: '২০০০ টাকা', contact: '01700000000',
      studentName: 'টেস্ট', note: 'এটি একটি টেস্ট ইমেইল'
    });
    UI.showToast(ok ? '✅ টেস্ট ইমেইল পাঠানো হয়েছে!' : '❌ ইমেইল পাঠানো যায়নি। Key চেক করুন।');
  }

  /* ── DATA TOOLS ─────────────────────────────────────────────────────────── */
  function _buildDataTools() {
    const s = DataService.getAdminStats(), bn = s.bn;
    return `
    <div class="adm-section-head">
      <div><h2 class="adm-section-title">💾 ডেটা টুলস</h2></div>
    </div>
    <div class="adm-stat-grid" style="grid-template-columns:1fr 1fr;">
      <div class="adm-stat-card blue">
        <div class="adm-stat-num">${bn(s.approvedTeachers+s.pendingTeachers+s.rejectedTeachers)}</div>
        <div class="adm-stat-lbl">মোট শিক্ষক রেকর্ড</div>
      </div>
      <div class="adm-stat-card blue">
        <div class="adm-stat-num">${bn(s.approvedPosts+s.pendingPosts+s.rejectedPosts+s.archivedPosts)}</div>
        <div class="adm-stat-lbl">মোট পোস্ট রেকর্ড</div>
      </div>
      <div class="adm-stat-card orange">
        <div class="adm-stat-num">${bn(s.totalLeads)}</div>
        <div class="adm-stat-lbl">মোট লিড রেকর্ড</div>
      </div>
      <div class="adm-stat-card gray">
        <div class="adm-stat-num">${bn(s.archivedPosts)}</div>
        <div class="adm-stat-lbl">আর্কাইভড পোস্ট</div>
      </div>
    </div>
    <div class="adm-tools-grid">
      <div class="adm-tool-card">
        <div class="adm-tool-icon">📤</div>
        <div class="adm-tool-title">ব্যাকআপ ডাউনলোড</div>
        <div class="adm-tool-desc">সব ডেটা (শিক্ষক, পোস্ট, লিড) JSON ফাইলে সেভ করুন</div>
        <button class="adm-tool-btn" onclick="AdminPage.exportData()">📥 ব্যাকআপ নিন</button>
      </div>
      <div class="adm-tool-card">
        <div class="adm-tool-icon">📥</div>
        <div class="adm-tool-title">ব্যাকআপ রিস্টোর</div>
        <div class="adm-tool-desc">আগের ব্যাকআপ ফাইল থেকে ডেটা পুনরুদ্ধার করুন</div>
        <label class="adm-tool-btn" style="cursor:pointer;">
          📂 ফাইল বেছে নিন
          <input type="file" accept=".json" style="display:none;" onchange="AdminPage.importData(this)">
        </label>
      </div>
      <div class="adm-tool-card danger-card">
        <div class="adm-tool-icon">🔄</div>
        <div class="adm-tool-title">ডেটা রিসেট</div>
        <div class="adm-tool-desc">সব ডেটা মুছে প্রাথমিক অবস্থায় ফিরে যান</div>
        <button class="adm-tool-btn danger" onclick="AdminPage.resetData()">⚠️ রিসেট করুন</button>
      </div>
      <div class="adm-tool-card">
        <div class="adm-tool-icon">🗑️</div>
        <div class="adm-tool-title">পেন্ডিং মুছুন</div>
        <div class="adm-tool-desc">সব অপেক্ষমান অনুরোধ একসাথে মুছে ফেলুন</div>
        <button class="adm-tool-btn" onclick="AdminPage.clearPending()">🧹 সব পেন্ডিং মুছুন</button>
      </div>
    </div>`;
  }

  /* ── TEACHER MODAL ──────────────────────────────────────────────────────── */
  function openAddTeacher()       { _teacherModal(null); }
  function openEditTeacher(id)    { _teacherModal(DataService.getTeacherById(id)); }
  function openEditTeacherReq(id) { _teacherModal(DataService.getTeacherById(id), true); }

  function _teacherModal(t, isReq=false) {
    const areas=DataService.getAreas().filter(a=>a!=='সব');
    const meds=DataService.getMediums();
    UI.openModal(`
      <div class="modal-handle"></div>
      <div class="modal-title">${isReq?'✏️ শিক্ষক সম্পাদনা ও অনুমোদন':t?'✏️ শিক্ষক সম্পাদনা':'➕ নতুন শিক্ষক যোগ করুন'}</div>
      <div class="form-group"><label class="form-label">নাম <span style="color:#EF4444">*</span></label>
        <input class="form-input" id="mt-name" value="${_esc(t?.name||'')}" placeholder="শিক্ষকের নাম"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">যোগ্যতা</label>
          <input class="form-input" id="mt-qual" value="${_esc(t?.qual||'')}" placeholder="বিএ, এমএ..."></div>
        <div class="form-group"><label class="form-label">লিঙ্গ</label>
          <select class="form-input" id="mt-gender">
            <option value="">বাছাই করুন</option>
            ${['পুরুষ','মহিলা'].map(g=>`<option value="${g}"${t?.gender===g?' selected':''}>${g}</option>`).join('')}
          </select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">এলাকা</label>
          <select class="form-input" id="mt-area">${areas.map(a=>`<option value="${a}"${t?.area===a?' selected':''}>${a}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">মাধ্যম</label>
          <select class="form-input" id="mt-version">${meds.map(m=>`<option value="${m}"${t?.version===m?' selected':''}>${m}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label class="form-label">বিষয়সমূহ</label>
        <input class="form-input" id="mt-subjects" value="${_esc((t?.subjects||[]).join(', '))}" placeholder="গণিত, বিজ্ঞান, ইংরেজি"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">শ্রেণি</label>
          <input class="form-input" id="mt-classes" value="${_esc(t?.classes||'')}" placeholder="৯ম - ১২শ"></div>
        <div class="form-group"><label class="form-label">অভিজ্ঞতা</label>
          <input class="form-input" id="mt-exp" value="${_esc(t?.exp||'')}" placeholder="৩ বছর"></div>
      </div>
      <div class="form-group"><label class="form-label">পারিশ্রমিক</label>
        <input class="form-input" id="mt-fee" value="${_esc(t?.fee||'')}" placeholder="২০০০-৩০০০"></div>
      <div class="form-group"><label class="form-label">WhatsApp নম্বর</label>
        <input class="form-input" id="mt-wa" value="${_esc(t?.whatsapp||'')}" type="tel" placeholder="01XXXXXXXXX"></div>
      <div class="form-group"><label class="form-label">পরিচিতি</label>
        <textarea class="form-input" id="mt-bio" rows="2" placeholder="সংক্ষিপ্ত পরিচিতি...">${_esc(t?.bio||'')}</textarea></div>
      <div class="form-group">
        <label class="form-label">ছবি (ঐচ্ছিক)</label>
        <input type="file" accept="image/*" class="form-input" id="mt-img" onchange="AdminPage._handleMImg(this)">
        ${t?.image?`<img src="${t.image}" style="width:60px;height:60px;border-radius:50%;object-fit:cover;margin-top:8px;" id="mt-img-preview">`:
          `<div id="mt-img-preview"></div>`}
      </div>
      ${t ? `
      <div class="form-row">
        <div class="form-group"><label class="form-label">ভেরিফিকেশন</label>
          <select class="form-input" id="mt-verified">
            <option value="0"${!t.isVerified?' selected':''}>সাধারণ</option>
            <option value="1"${t.isVerified?' selected':''}>✅ যাচাইকৃত</option>
          </select></div>
        <div class="form-group"><label class="form-label">বুস্ট স্ট্যাটাস</label>
          <select class="form-input" id="mt-premium">
            <option value="0"${!t.isPremium?' selected':''}>সাধারণ</option>
            <option value="1"${t.isPremium?' selected':''}>✨ প্রিমিয়াম বুস্ট</option>
          </select></div>
      </div>
      <div class="form-group"><label class="form-label">ফিচার্ড (হোম স্লাইডার)</label>
        <select class="form-input" id="mt-feat">
          <option value="0"${!t.featured?' selected':''}>না</option>
          <option value="1"${t.featured?' selected':''}>হ্যাঁ</option>
        </select></div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        <button class="submit-btn" style="flex:1;" onclick="AdminPage._saveTeacher(${t?.id||'null'},${isReq})">
          ${isReq?'✅ অনুমোদন করুন':t?'💾 আপডেট করুন':'➕ যোগ করুন'}
        </button>
        <button onclick="UI.closeModalForce()" style="flex:0 0 auto;padding:14px 18px;border:1.5px solid var(--gray-200);border-radius:var(--radius-sm);background:none;font-family:var(--font);font-size:14px;cursor:pointer;">বাতিল</button>
      </div>`);
  }

  let _mImgData = null;
  function _handleMImg(input) {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 500*1024) { UI.showToast('❌ ছবি ৫০০KB-এর বেশি না'); input.value=''; return; }
    const reader = new FileReader();
    reader.onload = e => {
      _mImgData = e.target.result;
      const prev = document.getElementById('mt-img-preview');
      if (prev) prev.innerHTML = `<img src="${_mImgData}" style="width:60px;height:60px;border-radius:50%;object-fit:cover;margin-top:8px;">`;
    };
    reader.readAsDataURL(file);
  }

  function _saveTeacher(id, isReq) {
    const name = document.getElementById('mt-name')?.value?.trim();
    if (!name) { UI.showToast('❌ নাম দিন'); return; }
    const data = {
      name,
      qual:     document.getElementById('mt-qual')?.value||'',
      gender:   document.getElementById('mt-gender')?.value||'',
      area:     document.getElementById('mt-area')?.value||'',
      version:  document.getElementById('mt-version')?.value||'',
      subjects: document.getElementById('mt-subjects')?.value||'',
      classes:  document.getElementById('mt-classes')?.value||'',
      exp:      document.getElementById('mt-exp')?.value||'',
      fee:      document.getElementById('mt-fee')?.value||'',
      whatsapp: document.getElementById('mt-wa')?.value||'',
      bio:      document.getElementById('mt-bio')?.value||'',
    };
    if (_mImgData) { data.image = _mImgData; _mImgData = null; }
    const mtVer = document.getElementById('mt-verified');
    const mtPrem = document.getElementById('mt-premium');
    const mtFeat = document.getElementById('mt-feat');
    if (mtVer) data.isVerified = mtVer.value === '1';
    if (mtPrem) data.isPremium = mtPrem.value === '1';
    if (mtFeat) data.featured = mtFeat.value === '1';
    
    if (id) {
      DataService.updateTeacher(id, data);
      UI.showToast('✅ আপডেট হয়েছে');
      if (isReq) DataService.approveTeacher(id); // Approve if it was a request
    } else {
      DataService.addTeacher(data);
      UI.showToast('✅ শিক্ষক যোগ হয়েছে');
    }
    UI.closeModalForce();
    showSection(isReq?'requests':'teachers');
    _refreshBadge();
  }

  function togglePin(id){ const t=DataService.getTeacherById(id);if(!t)return; DataService.togglePin(id); UI.showToast(t.pinnedToTop?'📌 আনপিন করা হয়েছে':'📌 পিন করা হয়েছে'); showSection('teachers'); }
  function toggleVerified(id){ const t=DataService.getTeacherById(id);if(!t)return; DataService.toggleVerified(id); UI.showToast(t.isVerified?'✅ ভেরিফাইড':'❌ ভেরিফিকেশন সরানো হয়েছে'); showSection('teachers'); }
  function togglePremium(id){ const t=DataService.getTeacherById(id);if(!t)return; DataService.togglePremium(id); UI.showToast(t.isPremium?'✨ প্রিমিয়াম বুস্ট সক্রিয়':'⏸ বুস্ট সরানো হয়েছে'); showSection('teachers'); }
  function deleteTeacher(id){ UI.confirm('এই শিক্ষককে মুছবেন?',()=>{DataService.deleteTeacher(id);UI.showToast('✅ মুছে গেছে');showSection('teachers');}); }
  function deleteTeacherReq(id){ UI.confirm('এই অনুরোধ মুছবেন?',()=>{DataService.deleteTeacherReq(id);UI.showToast('✅ মুছে গেছে');showSection('requests');_refreshBadge();}); }
  function toggleFeatured(id){ const t=DataService.getTeacherById(id);if(!t)return; DataService.updateTeacher(id,{featured:!t.featured}); UI.showToast(t.featured?'আনফিচার করা হয়েছে':'⭐ ফিচার্ড হয়েছে'); showSection('teachers'); }
  function toggleAvail(id){ const t=DataService.getTeacherById(id);if(!t)return; DataService.updateTeacher(id,{avail:!t.avail}); UI.showToast(t.avail?'ব্যস্ত হিসেবে চিহ্নিত':'✅ সক্রিয় হিসেবে চিহ্নিত'); showSection('teachers'); }
  function approveTeacher(id){DataService.approveTeacher(id);UI.showToast('✅ শিক্ষক অনুমোদিত');showSection('requests');_refreshBadge();}
  function rejectTeacher(id){DataService.rejectTeacher(id);UI.showToast('❌ প্রত্যাখ্যাত');showSection('requests');_refreshBadge();}

  /* ── POST MODAL ─────────────────────────────────────────────────────────── */
  function openAddPost()       { _postModal(null); }
  function openEditPost(id)    { _postModal(DataService.getPostById(id)); }
  function openEditPostReq(id) { _postModal(DataService.getPostById(id), true); }

  function _postModal(p, isReq=false) {
    const areas=DataService.getAreas().filter(a=>a!=='সব');
    const meds=DataService.getMediums();
    const clss=DataService.getClasses();
    const days=DataService.getWeeklyDays();
    UI.openModal(`
      <div class="modal-handle"></div>
      <div class="modal-title">${isReq?'✏️ পোস্ট সম্পাদনা ও অনুমোদন':p?'✏️ পোস্ট সম্পাদনা':'➕ নতুন পোস্ট যোগ করুন'}</div>
      <div class="form-group"><label class="form-label">শিরোনাম <span style="color:#EF4444">*</span></label>
        <input class="form-input" id="mp-title" value="${_esc(p?.title||'')}" placeholder="পোস্টের শিরোনাম"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">শ্রেণি</label>
          <select class="form-input" id="mp-cls">${clss.map(c=>`<option value="${c}"${p?.cls===c?' selected':''}>${c}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">এলাকা</label>
          <select class="form-input" id="mp-area">${areas.map(a=>`<option value="${a}"${p?.area===a?' selected':''}>${a}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label class="form-label">বিষয়</label>
        <input class="form-input" id="mp-subject" value="${_esc(p?.subject||'')}" placeholder="গণিত, বিজ্ঞান"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">মাধ্যম</label>
          <select class="form-input" id="mp-version">${meds.map(m=>`<option value="${m}"${p?.version===m?' selected':''}>${m}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">সাপ্তাহিক দিন</label>
          <select class="form-input" id="mp-days">${days.map(d=>`<option value="${d}"${p?.days===d?' selected':''}>${d}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label class="form-label">বাজেট</label>
        <input class="form-input" id="mp-budget" value="${_esc(p?.budget||'')}" placeholder="২০০০ টাকা"></div>
      <div class="form-group"><label class="form-label">নোট</label>
        <textarea class="form-input" id="mp-note" rows="2" placeholder="অতিরিক্ত তথ্য...">${_esc(p?.note||'')}</textarea></div>
      ${p ? `
      <div class="form-group"><label class="form-label">কাজের অবস্থা</label>
        <select class="form-input" id="mp-jobstatus">
          <option value="pending"${(p?.jobStatus||'pending')==='pending'?' selected':''}>⏳ অপেক্ষায়</option>
          <option value="assigned"${p?.jobStatus==='assigned'?' selected':''}>👤 নিযুক্ত</option>
          <option value="completed"${p?.jobStatus==='completed'?' selected':''}>✅ সম্পন্ন</option>
        </select></div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        <button class="submit-btn" style="flex:1;" onclick="AdminPage._savePost(${p?.id||'null'},${isReq})">
          ${isReq?'✅ অনুমোদন করুন':p?'💾 আপডেট করুন':'➕ যোগ করুন'}
        </button>
        <button onclick="UI.closeModalForce()" style="flex:0 0 auto;padding:14px 18px;border:1.5px solid var(--gray-200);border-radius:var(--radius-sm);background:none;font-family:var(--font);font-size:14px;cursor:pointer;">বাতিল</button>
      </div>`);
  }

  function _savePost(id, isReq) {
    const title=document.getElementById('mp-title')?.value?.trim();
    if(!title){UI.showToast('❌ শিরোনাম দিন');return;}
    const data={
      title,
      cls:document.getElementById('mp-cls')?.value||'',
      area:document.getElementById('mp-area')?.value||'',
      subject:document.getElementById('mp-subject')?.value||'',
      version:document.getElementById('mp-version')?.value||'',
      days:document.getElementById('mp-days')?.value||'',
      budget:document.getElementById('mp-budget')?.value||'',
      note:document.getElementById('mp-note')?.value||''
    };
    const jobStatusEl = document.getElementById('mp-jobstatus');
    if (jobStatusEl) data.jobStatus = jobStatusEl.value;
    if(id){
      DataService.updatePost(id,data);
      UI.showToast('✅ পোস্ট আপডেট হয়েছে');
      if(isReq) DataService.approvePost(id); // Approve if it was a request
    }else{
      data.date='এইমাত্র';data.jobStatus='pending';
      DataService.addPost(data);
      UI.showToast('✅ পোস্ট যোগ হয়েছে');
    }
    UI.closeModalForce();
    showSection(isReq?'requests':'posts');
    _refreshBadge();
  }

  function setJobStatus(postId, status) {
    const labels = {pending:'অপেক্ষায়',assigned:'নিযুক্ত',completed:'সম্পন্ন'};
    DataService.setJobStatus(postId, status);
    UI.showToast(`✅ কাজের অবস্থা: ${labels[status]||status}`);
    showSection('posts');
  }

  function markCompleted(postId) {
    UI.confirm('এই পোস্টের কাজ সম্পন্ন হিসেবে চিহ্নিত করবেন?', () => {
      DataService.setJobStatus(postId, 'completed');
      UI.showToast('✅ কাজ সম্পন্ন হিসেবে চিহ্নিত হয়েছে!');
      showSection('posts');
    });
  }

  function archivePost(id) {
    UI.confirm('এই পোস্ট আর্কাইভ করবেন? (পাবলিক লিস্ট থেকে সরে যাবে)', () => {
      DataService.archivePost(id);
      UI.showToast('🗂️ পোস্ট আর্কাইভ হয়েছে');
      showSection('posts');
    });
  }

  function unarchivePost(id) {
    UI.confirm('এই পোস্ট পুনরায় সক্রিয় করবেন?', () => {
      DataService.unarchivePost(id);
      UI.showToast('♻️ পোস্ট পুনরায় সক্রিয় হয়েছে');
      showSection('archive');
    });
  }

  function expirePost(id){
    UI.confirm('এই পোস্টটি মেয়াদোত্তীর্ণ হিসেবে চিহ্নিত করবেন?',()=>{
      DataService.expirePost(id);
      UI.showToast('⏳ পোস্ট মেয়াদোত্তীর্ণ হিসেবে চিহ্নিত');
      showSection('posts');
      _refreshBadge();
    });
  }

  function renewPost(id){
    UI.confirm('এই পোস্টটি রিনিউ করবেন?',()=>{
      DataService.renewPost(id);
      UI.showToast('✅ পোস্ট রিনিউ করা হয়েছে');
      showSection('posts');
      _refreshBadge();
    });
  }

  function deletePost(id){
    UI.confirm('এই পোস্ট স্থায়ীভাবে মুছবেন?',()=>{
      DataService.deletePost(id);
      UI.showToast('✅ মুছে গেছে');
      // If in archive section, stay there
      showSection(_sec === 'archive' ? 'archive' : 'posts');
    });
  }
  function deletePostReq(id){UI.confirm('এই অনুরোধ মুছবেন?',()=>{DataService.deletePostReq(id);UI.showToast('✅ মুছে গেছে');showSection('requests');_refreshBadge();});}
  function approvePost(id){DataService.approvePost(id);UI.showToast('✅ পোস্ট অনুমোদিত');showSection('requests');_refreshBadge();}
  function rejectPost(id){DataService.rejectPost(id);UI.showToast('❌ প্রত্যাখ্যাত');showSection('requests');_refreshBadge();}

  /* ── LEAD ACTIONS ───────────────────────────────────────────────────────── */
  function updateLeadStatus(id, status) {
    DataService.updateLead(id, {status});
    UI.showToast(`✅ লিড স্ট্যাটাস: ${_leadStatusBn(status)}`);
    _refreshBadge();
    showSection('leads');
  }

  function deleteLead(id) {
    UI.confirm('এই লিড মুছবেন?', () => {
      DataService.deleteLead(id);
      UI.showToast('✅ লিড মুছে গেছে');
      _refreshBadge();
      showSection('leads');
    });
  }

  function openLeadNote(id) {
    const lead = DataService.getLeadById(id);
    if (!lead) return;
    UI.openModal(`
      <div class="modal-handle"></div>
      <div class="modal-title">📝 লিড নোট</div>
      <div style="font-size:13px;color:var(--gray-500);margin-bottom:12px;">
        ${lead.teacherName||lead.postTitle||'লিড #'+lead.id}
      </div>
      <div class="form-group">
        <label class="form-label">নোট লিখুন</label>
        <textarea class="form-input" id="lead-note-input" rows="4" placeholder="যোগাযোগের তথ্য, ফলাফল, মন্তব্য...">${_esc(lead.note||'')}</textarea>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="submit-btn" style="flex:1;" onclick="AdminPage._saveLeadNote(${id})">💾 সেভ করুন</button>
        <button onclick="UI.closeModalForce()" style="flex:0 0 auto;padding:14px 18px;border:1.5px solid var(--gray-200);border-radius:var(--radius-sm);background:none;font-family:var(--font);font-size:14px;cursor:pointer;">বাতিল</button>
      </div>`);
  }

  function _saveLeadNote(id) {
    const note = document.getElementById('lead-note-input')?.value || '';
    DataService.updateLead(id, {note});
    UI.showToast('✅ নোট সেভ হয়েছে');
    UI.closeModalForce();
    showSection('leads');
  }

  /* ── DATA TOOLS ─────────────────────────────────────────────────────────── */
  function exportData(){
    const json=DataService.exportBackup();
    const blob=new Blob([json],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;
    a.download='madaripur-tuition-backup-'+new Date().toISOString().slice(0,10)+'.json';
    a.click();URL.revokeObjectURL(url);
    UI.showToast('✅ ব্যাকআপ ডাউনলোড হচ্ছে');
  }
  function importData(input){
    const file=input.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=e=>{
      const ok=DataService.importBackup(e.target.result);
      UI.showToast(ok?'✅ ইমপোর্ট সফল':'❌ ফাইল ভুল');
      if(ok) showSection('overview');
      input.value='';
    };reader.readAsText(file);
  }
  function resetData(){UI.confirm('সত্যিই রিসেট করবেন? সব পরিবর্তন মুছে যাবে।',()=>{DataService.resetToSeed();UI.showToast('✅ রিসেট হয়েছে');showSection('overview');});}
  function clearPending(){UI.confirm('সব পেন্ডিং অনুরোধ মুছবেন?',()=>{DataService.clearPendingRequests();UI.showToast('✅ পেন্ডিং মুছে গেছে');showSection('requests');_refreshBadge();});}

  /* ── HELPERS ────────────────────────────────────────────────────────────── */
  function _refreshBadge(){
    const n=DataService.getPendingTeachers().length+DataService.getPendingPosts().length;
    const nl=DataService.getAllLeads().filter(l=>l.status==='new').length;
    document.querySelectorAll('.adm-nav-item[data-sec="requests"] .adm-nav-label').forEach(el=>{
      el.innerHTML=`অনুরোধসমূহ${n?` <span class="adm-badge">${n}</span>`:''}`;
    });
    document.querySelectorAll('.adm-nav-item[data-sec="leads"] .adm-nav-label').forEach(el=>{
      el.innerHTML=`লিড ম্যানেজমেন্ট${nl?` <span class="adm-badge">${nl}</span>`:''}`;
    });
    const pulse=document.querySelector('.adm-badge-pulse');
    const total=n+nl;
    if(pulse){pulse.textContent=total||'';pulse.style.display=total?'inline':'none';}
  }

  function _esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function _leadStatusBn(status) {
    return {new:'🆕 নতুন',contacted:'📞 যোগাযোগ',converted:'✅ কনভার্টেড',closed:'🔒 বন্ধ'}[status]||status;
  }

  function _timeAgo(iso) {
    if (!iso) return '—';
    try {
      const diff = Date.now() - new Date(iso).getTime();
      const mins = Math.floor(diff/60000);
      if (mins < 1) return 'এইমাত্র';
      if (mins < 60) return `${mins} মিনিট আগে`;
      const hrs = Math.floor(mins/60);
      if (hrs < 24) return `${hrs} ঘণ্টা আগে`;
      const days = Math.floor(hrs/24);
      if (days < 30) return `${days} দিন আগে`;
      return `${Math.floor(days/30)} মাস আগে`;
    } catch(e) { return '—'; }
  }

  function _setTQ(q){_tq=q;showSection('teachers');}
  function _setPQ(q){_pq=q;showSection('posts');}
  function _setPostFilter(filterKey, val) {
    if (filterKey === 'jobStatus') {
      _postJobFilter = val;
    } else if (filterKey === 'expired') {
      _postExpiredFilter = val;
    }
    showSection('posts');
  }
  function _setLeadStatus(s){_leadStatusFilter=s;showSection('leads');}
  function _setLeadSource(s){_leadSourceFilter=s;showSection('leads');}
  function _setLeadQuery(q){_leadQuery=q;showSection('leads');}
  function _setArchiveQ(q){_archiveQuery=q;showSection('archive');}

  return {
    boot,doLogin,doLogout,showSection,toggleSidebar,
    saveSettings,testEmail,exportData,importData,resetData,clearPending,
    openAddTeacher,openEditTeacher,openEditTeacherReq,
    _handleMImg,_saveTeacher,_switchReqTab,
    deleteTeacher,deleteTeacherReq,toggleFeatured,toggleAvail,togglePin,
    approveTeacher,rejectTeacher,
    openAddPost,openEditPost,openEditPostReq,
    _savePost,deletePost,deletePostReq,approvePost,rejectPost,
    setJobStatus,markCompleted,archivePost,unarchivePost,expirePost,renewPost,
    updateLeadStatus,deleteLead,openLeadNote,_saveLeadNote,
    _setTQ,_setPQ,_setPostFilter,
    _setLeadStatus,_setLeadSource,_setLeadQuery,_setArchiveQ
  };
})();
