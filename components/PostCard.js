/**
 * components/PostCard.js — v5 with Lead Tracking
 */

const PostCard = (() => {

  function _metaChips(post) {
    return `
      <span class="meta-chip">📚 ${post.cls}</span>
      <span class="meta-chip">📍 ${post.area}</span>
      <span class="meta-chip">📅 ${post.days || '—'}</span>
      <span class="meta-chip">🎓 ${post.version}</span>`;
  }

  function _header(post) {
    const idBadge = `<span class="post-id-badge">#${post.id}</span>`;
    let statusBadge = '';
    if (post.jobStatus === 'completed') {
      statusBadge = '<span class="job-status-badge completed">✅ শিক্ষক পেয়েছে</span>';
    } else if (post.jobStatus === 'assigned') {
      statusBadge = '<span class="job-status-badge assigned">👤 শিক্ষক নির্ধারিত</span>';
    }
    return `
      <div class="post-card-header">
        <div class="post-title-wrap">
          ${idBadge}
          <div class="post-title">${post.title}</div>
        </div>
        <div class="post-badges-wrap">
          ${statusBadge}
        </div>
      </div>`;
  }

  function compact(post) {
    return `
      <div class="post-card" onclick="PostModal.open(${post.id})">
        ${_header(post)}
        <div class="post-meta">${_metaChips(post)}</div>
        <div class="post-footer">
          <div class="post-budget">৳ ${post.budget}</div>
          <div class="post-date">⏰ ${post.date}</div>
          <button class="apply-btn"
            onclick="event.stopPropagation(); PostModal.open(${post.id})">
            বিস্তারিত
          </button>
        </div>
      </div>`;
  }

  function full(post) {
    const noteHtml = post.note
      ? `<div class="post-note">💬 ${post.note}</div>` : '';
    return `
      <div class="post-card" onclick="PostModal.open(${post.id})">
        ${_header(post)}
        <div class="post-meta">
          ${_metaChips(post)}
          <span class="meta-chip">✏️ ${post.subject}</span>
        </div>
        ${noteHtml}
        <div class="post-footer">
          <div class="post-budget">৳ ${post.budget}</div>
          <div class="post-date">⏰ ${post.date}</div>
          <button class="apply-btn"
            onclick="event.stopPropagation(); PostCard._applyWA(${post.id})">
            আবেদন করুন
          </button>
        </div>
      </div>`;
  }

  function _applyWA(postId) {
    const post = DataService.getPostById(Number(postId));
    if (!post) return;
    const waNum = DataService.getWhatsApp();
    if (!waNum) { UI.showToast('হোয়াটসঅ্যাপ নম্বর সেট করা নেই।'); return; }
    // Track lead
    DataService.trackLead({
      source: 'post_apply',
      postId: post.id,
      postTitle: post.title,
      area: post.area,
      contact: post.contact || undefined
    });
    const msg =
      `আমি টিউশনের জন্য আবেদন করতে চাই।\n\n` +
      `📋 পোস্ট: ${post.title} (#${post.id})\n` +
      `📚 শ্রেণি: ${post.cls}\n` +
      `✏️ বিষয়: ${post.subject}\n` +
      `📍 এলাকা: ${post.area}\n` +
      `🎓 মাধ্যম: ${post.version}\n` +
      `💰 বাজেট: ৳${post.budget}\n` +
      `📅 সাপ্তাহিক: ${post.days || '—'}\n\n` +
      `আমি এই পোস্টের জন্য একজন শিক্ষক হতে আগ্রহী। অনুগ্রহ করে আমার সাথে যোগাযোগ করুন।`;
    UI.openWhatsApp(waNum, msg);
  }

  return { compact, full, _applyWA };
})();


/**
 * PostModal — Bottom-sheet post detail
 */
const PostModal = (() => {

  function open(id) {
    const post = DataService.getPostById(id);
    if (!post) return;

    const noteHtml = post.note
      ? `<div class="modal-note">💬 ${post.note}</div>` : '';

    const waNum = DataService.getWhatsApp();
    const postContact = post.contact || '';

    let jobStatusHtml = '';
    if (post.jobStatus === 'completed') {
      jobStatusHtml = '<div class="modal-job-status completed">✅ শিক্ষক পেয়েছে</div>';
    } else if (post.jobStatus === 'assigned') {
      jobStatusHtml = '<div class="modal-job-status assigned">👤 শিক্ষক নির্ধারিত</div>';
    } else if (post.jobStatus === 'pending') {
      jobStatusHtml = '<div class="modal-job-status pending">⏳ শিক্ষক খোঁজা হচ্ছে</div>';
    }

    const deleteBtn = `
      <button class="modal-delete-req-btn"
        onclick="PostModal.requestDelete(${post.id})">
        🗑️ মুছে ফেলার অনুরোধ
      </button>`;

    // Direct WhatsApp to post contact (premium/direct contact) — also track
    const contactSection = postContact
      ? `<div class="modal-contact-box">
          <div class="modal-contact-label">📞 অভিভাবকের হোয়াটসঅ্যাপ নম্বর</div>
          <a href="https://wa.me/880${postContact.replace(/^0/,'').replace(/\D/g,'')}"
             target="_blank" class="modal-wa-direct-btn"
             onclick="event.stopPropagation(); PostModal._trackDirectContact(${post.id})">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            ${postContact} — সরাসরি WhatsApp করুন
          </a>
         </div>` : '';

    const html = `
      <div class="modal-handle"></div>
      <div class="modal-id-row">পোস্ট আইডি: <strong>#${post.id}</strong></div>
      <div class="modal-title">
        ${post.title}
      </div>
      <div class="modal-sub">⏰ ${post.date}</div>
      ${jobStatusHtml}
      ${_row('📚', 'শ্রেণি',         post.cls)}
      ${_row('✏️', 'বিষয়',          post.subject)}
      ${_row('📍', 'এলাকা',          post.area)}
      ${_row('📅', 'সাপ্তাহিক দিন', post.days || '—')}
      ${_row('🎓', 'মাধ্যম',         post.version)}
      ${_row('💰', 'মাসিক বাজেট',   post.budget)}
      ${noteHtml}
      ${contactSection}
      <button class="modal-action-btn"
        onclick="PostModal._applyAdmin(${post.id}); UI.closeModalForce()">
        📩 শিক্ষক হিসেবে আবেদন করুন
      </button>
      ${deleteBtn}
      <button onclick="UI.closeModalForce()"
        style="width:100%;margin-top:10px;border:none;background:none;
          font-family:var(--font);font-size:14px;color:var(--gray-400);
          padding:10px;cursor:pointer;">
        বন্ধ করুন
      </button>`;

    UI.openModal(html);
  }

  function _trackDirectContact(postId) {
    const post = DataService.getPostById(Number(postId));
    if (!post) return;
    DataService.trackLead({
      source: 'post_whatsapp',
      postId: post.id,
      postTitle: post.title,
      area: post.area,
      contact: post.contact || undefined
    });
  }

  function _applyAdmin(id) {
    const post = DataService.getPostById(id);
    if (!post) return;
    const waNum = DataService.getWhatsApp();
    if (!waNum) { UI.showToast('হোয়াটসঅ্যাপ নম্বর সেট করা নেই।'); return; }
    // Track lead
    DataService.trackLead({
      source: 'post_apply',
      postId: post.id,
      postTitle: post.title,
      area: post.area,
      contact: post.contact || undefined
    });
    const msg =
      `আমি এই টিউশন পোস্টের জন্য শিক্ষক হিসেবে আবেদন করতে চাই।\n\n` +
      `📋 পোস্ট: ${post.title} (#${post.id})\n` +
      `📚 শ্রেণি: ${post.cls}\n` +
      `✏️ বিষয়: ${post.subject}\n` +
      `📍 এলাকা: ${post.area}\n` +
      `🎓 মাধ্যম: ${post.version}\n` +
      `💰 বাজেট: ৳${post.budget}\n` +
      `📅 সাপ্তাহিক: ${post.days || '—'}\n\n` +
      `আমি এই পোস্টের জন্য পড়াতে আগ্রহী। অনুগ্রহ করে আমার সাথে যোগাযোগ করুন।`;
    UI.openWhatsApp(waNum, msg);
  }

  function requestDelete(id) {
    const post = DataService.getPostById(id);
    if (!post) return;
    const waNum = DataService.getWhatsApp();
    UI.closeModalForce();
    UI.openModal(`
      <div class="modal-handle"></div>
      <div style="text-align:center;padding:8px 0 12px;">
        <div style="font-size:36px;margin-bottom:8px;">🗑️</div>
        <div style="font-size:15px;font-weight:600;color:var(--gray-800);margin-bottom:6px;">পোস্ট মুছে ফেলার অনুরোধ</div>
        <div style="font-size:13px;color:var(--gray-500);">পোস্ট #${id}: ${post.title}</div>
      </div>
      <div style="font-size:13px;color:var(--gray-600);background:var(--bg);border-radius:10px;padding:12px;margin:12px 0;line-height:1.6;">
        এই বাটনে ক্লিক করলে আপনার হোয়াটসঅ্যাপ থেকে অ্যাডমিনকে মুছে ফেলার অনুরোধ পাঠানো হবে।
      </div>
      <button class="modal-action-btn" style="background:#EF4444;"
        onclick="UI.openWhatsApp('${waNum}','আমার একটি পোস্ট মুছে দিন। পোস্ট আইডি: #${id}, শিরোনাম: ${post.title}'); UI.closeModalForce()">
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

  return { open, requestDelete, _applyAdmin, _trackDirectContact };
})();
