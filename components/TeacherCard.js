/**
 * components/TeacherCard.js — v5 with Lead Tracking
 */

const TeacherCard = (() => {

  function featured(t) {
    return `
      <div class="teacher-card featured ${t.isPremium ? 'premium-highlight' : ''}" onclick="TeacherModal.open(${t.id})">
        ${t.pinnedToTop ? '<div class="teacher-badge pinned-badge">📌 পিন্ড</div>' : ''}
        ${t.isPremium ? '<div class="teacher-badge premium-badge">✨ প্রিমিয়াম</div>' : ''}
        ${t.isVerified ? '<div class="teacher-badge verified-badge">✅ যাচাইকৃত</div>' : ''}
        <div class="teacher-card-top">
          ${UI.avatar(t, 64, 26)}
          <div class="teacher-card-info">
            <div class="teacher-name">${t.name}</div>
            <div class="teacher-qual">${t.qual}</div>
            <div class="teacher-meta">📍 ${t.area} · 📚 ${t.classes}</div>
          </div>
        </div>
        <div class="teacher-card-bottom">
          <div class="teacher-subjects">${(t.subjects || []).join(', ')}</div>
          <div class="teacher-fee">${t.fee}</div>
        </div>
      </div>`;
  }

  function list(t) {
    return `
      <div class="teacher-list-card ${t.isPremium ? 'premium-highlight' : ''}" onclick="TeacherModal.open(${t.id})">
        ${t.pinnedToTop ? '<div class="teacher-badge pinned-badge">📌 পিন্ড</div>' : ''}
        ${t.isPremium ? '<div class="teacher-badge premium-badge">✨ প্রিমিয়াম</div>' : ''}
        ${t.isVerified ? '<div class="teacher-badge verified-badge">✅ যাচাইকৃত</div>' : ''}
        <div class="teacher-avatar-circle" style="width:56px;height:56px;font-size:22px;">
          ${t.image ? `<img src="${t.image}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : (t.initial || t.name[0])}
        </div>
        <div class="teacher-list-info">
          <div class="teacher-list-name">${t.name}</div>
          <div class="teacher-list-qual">${t.qual}</div>
          <div class="teacher-list-footer">
            <div class="teacher-area">📍 ${t.area} · 📚 ${t.classes}</div>
            <div class="teacher-list-fee">${t.fee}</div>
          </div>
        </div>
      </div>`;
  }

  function modalHtml(id) {
    const t = DataService.getTeacherById(id);
    if (!t) return '';
    return `
      <div class="modal-handle"></div>
      <div class="teacher-modal-content">
        <div class="teacher-modal-header">
          ${UI.avatar(t, 80, 32)}
          <div class="teacher-modal-info">
            <div class="teacher-modal-name">${t.name}</div>
            <div class="teacher-modal-qual">${t.qual}</div>
            <div class="teacher-modal-meta">
              ${t.pinnedToTop ? '<span class="teacher-badge pinned-badge">📌 পিন্ড</span>' : ''}
              ${t.isPremium ? '<span class="teacher-badge premium-badge">✨ প্রিমিয়াম</span>' : ''}
              ${t.isVerified ? '<span class="teacher-badge verified-badge">✅ যাচাইকৃত</span>' : ''}
            </div>
          </div>
        </div>
        <div class="teacher-modal-details">
          <div class="detail-row"><span>এলাকা:</span> <span>${t.area}</span></div>
          <div class="detail-row"><span>শ্রেণি:</span> <span>${t.classes}</span></div>
          <div class="detail-row"><span>বিষয়:</span> <span>${(t.subjects || []).join(', ')}</span></div>
          <div class="detail-row"><span>মাধ্যম:</span> <span>${t.version}</span></div>
          <div class="detail-row"><span>অভিজ্ঞতা:</span> <span>${t.exp}</span></div>
          <div class="detail-row"><span>পারিশ্রমিক:</span> <span>${t.fee}</span></div>
          ${t.bio ? `<div class="detail-row"><span>পরিচিতি:</span> <span>${t.bio}</span></div>` : ''}
        </div>
        <button class="modal-action-btn" onclick="TeacherCard._contactWA(${t.id})">
          📞 WhatsApp-এ যোগাযোগ করুন
        </button>
        <button class="modal-close-btn" onclick="UI.closeModal()">বাতিল করুন</button>
      </div>
    `;
  }

  function _contactWA(teacherId) {
    const t = DataService.getTeacherById(Number(teacherId));
    if (!t) return;
    
    // Track lead
    DataService.trackLead({
      source: 'teacher_whatsapp',
      teacherId: t.id,
      teacherName: t.name,
      area: t.area,
      contact: t.whatsapp || undefined
    });

    const msg = `আমি ${t.name} স্যারের সাথে টিউশনের ব্যাপারে কথা বলতে চাই।`;
    UI.openWhatsApp(t.whatsapp, msg);
  }

  return { featured, list, modalHtml, _contactWA };
})();


/**
 * TeacherModal — Bottom-sheet teacher profile
 */
const TeacherModal = (() => {

  function open(id) {
    const t = DataService.getTeacherById(id);
    if (!t) return;

    const avatarHtml = t.image
      ? `<img src="${t.image}" alt="${t.name}"
           style="width:72px;height:72px;border-radius:50%;object-fit:cover;margin:0 auto 12px;display:block;">`
      : `<div style="width:72px;height:72px;border-radius:50%;
           background:linear-gradient(135deg,var(--primary-light),var(--primary));
           display:flex;align-items:center;justify-content:center;
           font-size:28px;color:#fff;font-weight:700;margin:0 auto 12px;">
           ${t.initial || t.name[0]}
         </div>`;

    const isPremium = t.tier === 'premium';
    const waNum = t.whatsapp || t.phone || '';
    const adminWa = DataService.getWhatsApp();

    const applyMsg =
      `আমি ${t.name} স্যারের সাথে টিউশনের ব্যাপারে আবেদন করতে চাই.\n\n` +
      `👨‍🏫 শিক্ষক: ${t.name} (#${t.id})\n` +
      `🎓 যোগ্যতা: ${t.qual}\n` +
      `📍 এলাকা: ${t.area}\n` +
      `📚 বিষয়: ${(t.subjects||[]).join(', ')}\n` +
      `🏫 শ্রেণি: ${t.classes}\n` +
      `📖 মাধ্যম: ${t.version}\n` +
      `💰 পারিশ্রমিক: ৳${t.fee}/মাস\n\n` +
      `অনুগ্রহ করে আমার সাথে যোগাযোগ করুন।`;

    const deleteBtn = `
      <button class="modal-delete-req-btn"
        onclick="TeacherModal.requestDelete(${t.id})">
        🗑️ শিক্ষক ডেটা মুছে ফেলার অনুরোধ
      </button>`;

    const waIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;

    // Contact section — for premium teacher with direct WA, track lead on click
    const contactSection = isPremium && waNum
      ? `<div class="modal-premium-contact">
          <div class="premium-contact-label">⭐ প্রিমিয়াম শিক্ষক — সরাসরি যোগাযোগ করুন</div>
          <a href="https://wa.me/880${waNum.replace(/^0/,'').replace(/\D/g,'')}"
             target="_blank" class="modal-wa-direct-btn premium-wa-btn"
             onclick="TeacherModal._trackWA(${t.id})">
            ${waIcon}
            ${waNum} — সরাসরি WhatsApp করুন
          </a>
         </div>`
      : `<button class="modal-action-btn"
          onclick="TeacherModal._applyAdmin(${t.id}); UI.closeModalForce()">
          📩 শিক্ষকের জন্য আবেদন করুন
        </button>`;

    const html = `
      <div class="modal-handle"></div>
      <div style="text-align:center;margin-bottom:16px;position:relative;">
        ${isPremium ? '<div class="modal-premium-crown">⭐ প্রিমিয়াম শিক্ষক</div>' : ''}
        ${avatarHtml}
        <div class="modal-id-row">আইডি: <strong>#${t.id}</strong></div>
        <div class="modal-title">${t.name}${t.featured ? ' ⭐' : ''}</div>
        <div class="modal-sub">${t.qual}</div>
        <span class="avail-badge ${t.avail ? 'available' : 'busy'}">
          ${t.avail ? '✓ টিউশনি পড়াচ্ছেন' : '✗ এই মুহূর্তে ব্যস্ত'}
        </span>
      </div>
      ${_row('📍', 'এলাকা',              t.area)}
      ${_row('📚', 'বিষয়',              (t.subjects || []).join(', '))}
      ${_row('🎓', 'শ্রেণি',             t.classes)}
      ${_row('⏰', 'অভিজ্ঞতা',           t.exp)}
      ${_row('📖', 'মাধ্যম',             t.version)}
      ${_row('💰', 'মাসিক পারিশ্রমিক',  '৳ ' + t.fee)}
      <div style="background:var(--bg);border-radius:var(--radius-sm);
        padding:12px;margin:12px 0;font-size:13px;color:var(--gray-600);line-height:1.6;">
        💬 ${t.bio || ''}
      </div>
      ${contactSection}
      ${deleteBtn}
      <button onclick="UI.closeModalForce()"
        style="width:100%;margin-top:10px;border:none;background:none;
          font-family:var(--font);font-size:14px;color:var(--gray-400);
          padding:10px;cursor:pointer;">
        বন্ধ করুন
      </button>`;

    UI.openModal(html);
  }

  // Track when user clicks direct WhatsApp on premium teacher
  function _trackWA(teacherId) {
    const t = DataService.getTeacherById(teacherId);
    if (!t) return;
    DataService.trackLead({
      source: 'teacher_whatsapp',
      teacherId: t.id,
      teacherName: t.name,
      area: t.area,
      contact: t.whatsapp || undefined
    });
  }

  // Track when user clicks apply via admin WhatsApp
  function _applyAdmin(teacherId) {
    const t = DataService.getTeacherById(teacherId);
    if (!t) return;
    const adminWa = DataService.getWhatsApp();
    if (!adminWa) { UI.showToast('হোয়াটসঅ্যাপ নম্বর সেট করা নেই।'); return; }
    // Track lead
    DataService.trackLead({
      source: 'teacher_apply',
      teacherId: t.id,
      teacherName: t.name,
      area: t.area,
      contact: null
    });
    const msg =
      `আমি ${t.name} স্যারের সাথে টিউশনের ব্যাপারে আবেদন করতে চাই.\n\n` +
      `👨‍🏫 শিক্ষক: ${t.name} (#${t.id})\n` +
      `🎓 যোগ্যতা: ${t.qual}\n` +
      `📍 এলাকা: ${t.area}\n` +
      `📚 বিষয়: ${(t.subjects||[]).join(', ')}\n` +
      `🏫 শ্রেণি: ${t.classes}\n` +
      `📖 মাধ্যম: ${t.version}\n` +
      `💰 পারিশ্রমিক: ৳${t.fee}/মাস\n\n` +
      `অনুগ্রহ করে আমার সাথে যোগাযোগ করুন।`;
    UI.openWhatsApp(adminWa, msg);
  }

  function requestDelete(id) {
    const t = DataService.getTeacherById(id);
    if (!t) return;
    const waNum = DataService.getWhatsApp();
    UI.closeModalForce();
    UI.openModal(`
      <div class="modal-handle"></div>
      <div style="text-align:center;padding:8px 0 12px;">
        <div style="font-size:36px;margin-bottom:8px;">🗑️</div>
        <div style="font-size:15px;font-weight:600;color:var(--gray-800);margin-bottom:6px;">শিক্ষক ডেটা মুছে ফেলার অনুরোধ</div>
        <div style="font-size:13px;color:var(--gray-500);">শিক্ষক #${id}: ${t.name}</div>
      </div>
      <div style="font-size:13px;color:var(--gray-600);background:var(--bg);border-radius:10px;padding:12px;margin:12px 0;line-height:1.6;">
        এই বাটনে ক্লিক করলে WhatsApp-এ অ্যাডমিনকে মুছে ফেলার অনুরোধ পাঠানো হবে।
      </div>
      <button class="modal-action-btn" style="background:#EF4444;"
        onclick="UI.openWhatsApp('${waNum}','আমার শিক্ষক প্রোফাইল মুছে দিন। শিক্ষক আইডি: #${id}, নাম: ${t.name}'); UI.closeModalForce()">
        📩 WhatsApp-এ মুছে ফেলার অনুরোধ পাঠান
      </button>
      <button onclick="UI.closeModalForce()"
        style="width:100%;margin-top:10px;border:none;background:none;
          font-family:var(--font);font-size:14px;color:var(--gray-400);
          padding:10px;cursor:pointer;">
        বাতিল করুন
      </button>`);
  }

  function _row(icon, label, val) {
    return `
      <div class="modal-info-row">
        <div class="modal-info-icon">${icon}</div>
        <div>
          <div class="modal-info-label">${label}</div>
          <div class="modal-info-val">${val || '—'}</div>
        </div>
      </div>`;
  }

  return { open, requestDelete, _trackWA, _applyAdmin };
})();
