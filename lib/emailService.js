/**
 * lib/emailService.js
 * -------------------
 * Email notification system using Web3Forms (free, no backend needed).
 *
 * HOW TO SET UP:
 * 1. Go to https://web3forms.com and click "Create Access Key"
 * 2. Enter your admin email address
 * 3. Copy the access key you receive
 * 4. In Admin Panel → Settings → Email সেটিংস, paste the key and save
 *
 * OR: Manually paste your key in DataService config (dataService.js)
 *     under _seedConfig → app → web3formsKey
 *
 * ALTERNATIVE: If you prefer EmailJS, replace _sendViaWeb3Forms with
 *              _sendViaEmailJS below and configure accordingly.
 */

const EmailService = (() => {

  const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

  // ─── Get config ───────────────────────────────────────────────────────────
  function _getKey() {
    const app = DataService.getAppMeta();
    return (app.web3formsKey || '').trim();
  }

  function _getAdminEmail() {
    const app = DataService.getAppMeta();
    return (app.adminEmail || '').trim();
  }

  // ─── Core send function ───────────────────────────────────────────────────
  async function _send(subject, htmlBody) {
    const key = _getKey();
    if (!key) {
      console.warn('[EmailService] Web3Forms key not configured. Please set it in Admin Panel > Settings.');
      // If we are in admin test mode, we might want to show a toast, 
      // but this function is generic. The caller (AdminPage.testEmail) handles its own toast.
      return false;
    }

    const adminEmail = _getAdminEmail();
    const payload = {
      access_key: key,
      subject: subject,
      message: htmlBody,
      from_name: 'মাদারীপুর টিউশন',
      to: adminEmail || '', // Web3Forms uses the account email by default if 'to' is missing
      botcheck: false,
    };

    try {
      const res = await fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        console.log('[EmailService] Email sent:', subject);
        return true;
      } else {
        console.error('[EmailService] Send failed:', data);
        return false;
      }
    } catch (err) {
      console.error('[EmailService] Network error:', err);
      return false;
    }
  }

  // ─── Teacher request notification ─────────────────────────────────────────
  async function notifyTeacherRequest(teacher) {
    const subject = `🆕 নতুন শিক্ষক আবেদন — ${teacher.name}`;
    const body = `
      <div style="font-family:'Hind Siliguri',Arial,sans-serif;max-width:560px;margin:0 auto;background:#f4f7f9;padding:20px;border-radius:12px;">
        <div style="background:linear-gradient(135deg,#0F766E,#14B8A6);padding:20px 24px;border-radius:10px 10px 0 0;">
          <h2 style="color:#fff;margin:0;font-size:18px;">📚 মাদারীপুর টিউশন</h2>
          <p style="color:rgba(255,255,255,.8);margin:4px 0 0;font-size:13px;">নতুন শিক্ষক আবেদন এসেছে</p>
        </div>
        <div style="background:#fff;padding:24px;border-radius:0 0 10px 10px;box-shadow:0 2px 12px rgba(0,0,0,.08);">
          <h3 style="color:#1E293B;margin:0 0 16px;font-size:16px;">👨‍🏫 আবেদনকারীর তথ্য</h3>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;width:36%;">নাম</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${teacher.name || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">এলাকা</td><td style="padding:10px 14px;">${teacher.area || '—'}</td></tr>
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">বিষয়</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${(teacher.subjects || []).join(', ') || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">মাধ্যম</td><td style="padding:10px 14px;">${teacher.version || '—'}</td></tr>
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">শিক্ষাগত যোগ্যতা</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${teacher.qual || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">অভিজ্ঞতা</td><td style="padding:10px 14px;">${teacher.exp || '—'}</td></tr>
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">পারিশ্রমিক</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${teacher.fee || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">হোয়াটসঅ্যাপ</td><td style="padding:10px 14px;color:#0F766E;font-weight:700;">${teacher.whatsapp || '—'}</td></tr>
            ${teacher.bio ? `<tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">পরিচিতি</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${teacher.bio}</td></tr>` : ''}
          </table>
          <div style="margin-top:20px;padding:14px;background:#F0FDFA;border-radius:8px;border-left:4px solid #0F766E;">
            <p style="margin:0;font-size:13px;color:#065F46;">⚡ অ্যাডমিন প্যানেলে লগইন করে এই আবেদন অনুমোদন বা প্রত্যাখ্যান করুন।</p>
          </div>
          <p style="font-size:11px;color:#94A3B8;margin-top:16px;">আবেদনের সময়: ${new Date().toLocaleString('bn-BD')}</p>
        </div>
      </div>
    `;
    return await _send(subject, body);
  }

  // ─── Post request notification ─────────────────────────────────────────────
  async function notifyPostRequest(post) {
    const subject = `🆕 নতুন টিউশন পোস্ট — ${post.title}`;
    const body = `
      <div style="font-family:'Hind Siliguri',Arial,sans-serif;max-width:560px;margin:0 auto;background:#f4f7f9;padding:20px;border-radius:12px;">
        <div style="background:linear-gradient(135deg,#0F766E,#14B8A6);padding:20px 24px;border-radius:10px 10px 0 0;">
          <h2 style="color:#fff;margin:0;font-size:18px;">📚 মাদারীপুর টিউশন</h2>
          <p style="color:rgba(255,255,255,.8);margin:4px 0 0;font-size:13px;">নতুন টিউশন পোস্ট এসেছে</p>
        </div>
        <div style="background:#fff;padding:24px;border-radius:0 0 10px 10px;box-shadow:0 2px 12px rgba(0,0,0,.08);">
          <h3 style="color:#1E293B;margin:0 0 16px;font-size:16px;">📋 পোস্টের বিবরণ</h3>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;width:36%;">শিরোনাম</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;font-weight:700;color:#0F766E;">${post.title || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">শিক্ষার্থী</td><td style="padding:10px 14px;">${post.studentName || '—'}</td></tr>
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">শ্রেণি</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${post.cls || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">বিষয়</td><td style="padding:10px 14px;">${post.subject || '—'}</td></tr>
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">এলাকা</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${post.area || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">মাধ্যম</td><td style="padding:10px 14px;">${post.version || '—'}</td></tr>
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">সাপ্তাহিক দিন</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${post.days || '—'}</td></tr>
            <tr><td style="padding:10px 14px;font-weight:700;">বাজেট</td><td style="padding:10px 14px;color:#0F766E;font-weight:700;">${post.budget || '—'}</td></tr>
            <tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">যোগাযোগ</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;color:#0F766E;font-weight:700;">${post.contact || '—'}</td></tr>
            ${post.address ? `<tr><td style="padding:10px 14px;font-weight:700;">ঠিকানা</td><td style="padding:10px 14px;">${post.address}</td></tr>` : ''}
            ${post.note ? `<tr style="background:#F1F5F9;"><td style="padding:10px 14px;font-weight:700;border-radius:6px 0 0 6px;">নোট</td><td style="padding:10px 14px;border-radius:0 6px 6px 0;">${post.note}</td></tr>` : ''}
          </table>
          <div style="margin-top:20px;padding:14px;background:#F0FDFA;border-radius:8px;border-left:4px solid #0F766E;">
            <p style="margin:0;font-size:13px;color:#065F46;">⚡ অ্যাডমিন প্যানেলে লগইন করে এই পোস্ট অনুমোদন বা প্রত্যাখ্যান করুন।</p>
          </div>
          <p style="font-size:11px;color:#94A3B8;margin-top:16px;">পোস্টের সময়: ${new Date().toLocaleString('bn-BD')}</p>
        </div>
      </div>
    `;
    return await _send(subject, body);
  }

  // ─── Check if email is configured ────────────────────────────────────────
  function isConfigured() {
    return !!_getKey();
  }

  return { notifyTeacherRequest, notifyPostRequest, isConfigured };
})();
