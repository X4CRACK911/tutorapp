/**
 * pages/forms.js
 * --------------
 * PostFormPage  → টিউশন পোস্ট করুন (saves as pending + email notification)
 * TutorFormPage → শিক্ষক হিসেবে যোগ দিন (saves as pending + email notification)
 */

// ─── Validate Bangladeshi mobile number ──────────────────────────────────────
function _validateBDPhone(num) {
  return /^(?:\+?880|0)1[3-9]\d{8}$/.test(num.trim());
}

// ─── Image compression via Canvas ────────────────────────────────────────────
function _compressImage(file, maxPx = 600, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file) return reject('ফাইল নেই');
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) return reject('শুধুমাত্র JPG, PNG বা WebP ফাইল গ্রহণযোগ্য।');
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        if (w > maxPx || h > maxPx) {
          if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
          else       { w = Math.round(w * maxPx / h); h = maxPx; }
        }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const approxBytes = Math.round((dataUrl.length * 3) / 4);
        if (approxBytes > 900000) {
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.55));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => reject('ছবি লোড করা যায়নি।');
      img.src = e.target.result;
    };
    reader.onerror = () => reject('ফাইল পড়া যায়নি।');
    reader.readAsDataURL(file);
  });
}


// ─── Tuition Post Form ────────────────────────────────────────────────────────

const PostFormPage = (() => {

  function init() {
    const areas   = DataService.getAreas().filter(a => a !== 'সব');
    const mediums = DataService.getMediums().filter(m => m !== 'সব');
    const classes = DataService.getClasses().filter(c => c !== 'সব' && c !== 'সব শ্রেণি');
    const days    = DataService.getWeeklyDays();

    const el = document.getElementById('post-form-body');
    if (!el) return;

    el.innerHTML = `
      ${FormBuilder.field('শিক্ষার্থীর নাম', FormBuilder.textInput('pf-name', 'পুরো নাম লিখুন'), true)}
      ${FormBuilder.row(
          FormBuilder.field('লিঙ্গ', FormBuilder.select('pf-gender', ['ছেলে', 'মেয়ে']), true),
          FormBuilder.field('শ্রেণি', FormBuilder.select('pf-cls', classes), true)
        )}
      ${FormBuilder.field('বিষয়সমূহ', FormBuilder.textInput('pf-subject', 'যেমন: গণিত, বিজ্ঞান, ইংরেজি'), true)}
      ${FormBuilder.row(
          FormBuilder.field('এলাকা', FormBuilder.select('pf-area', areas), true),
          FormBuilder.field('মাধ্যম', FormBuilder.select('pf-version', mediums), true)
        )}
      ${FormBuilder.row(
          FormBuilder.field('সপ্তাহে দিন', FormBuilder.select('pf-days', days)),
          FormBuilder.field('বাজেট (মাসিক)', FormBuilder.textInput('pf-budget', 'যেমন: ১৫০০ টাকা'))
        )}
      ${FormBuilder.field('হোয়াটসঅ্যাপ নম্বর', FormBuilder.textInput('pf-contact', '০১XXXXXXXXX', 'tel'), true,
          '<span style="color:var(--primary);font-size:12px;display:flex;align-items:center;gap:4px;margin-top:4px;">📱 <strong>হোয়াটসঅ্যাপ নম্বর দিন</strong> — শিক্ষক সরাসরি আপনার সাথে যোগাযোগ করতে পারবেন সহজে।</span>')}
      ${FormBuilder.field('বিস্তারিত ঠিকানা', FormBuilder.textInput('pf-address', 'গ্রাম/মহল্লা, থানা'))}
      ${FormBuilder.field('অতিরিক্ত তথ্য', FormBuilder.textarea('pf-note', 'অন্য কোনো বিশেষ প্রয়োজন থাকলে লিখুন...'))}

      <div class="form-approval-notice">
        ℹ️ পোস্টটি অ্যাডমিন অনুমোদনের পর প্রকাশিত হবে।
      </div>
      ${FormBuilder.submitBtn('📤 পোস্ট জমা দিন', 'PostFormPage.submit()', 'pf-submit-btn')}`;
  }

  function submit() {
    FormBuilder.clearErrors('post-form-body');

    const name    = FormBuilder.getValue('pf-name');
    const cls     = FormBuilder.getValue('pf-cls');
    const subject = FormBuilder.getValue('pf-subject');
    const area    = FormBuilder.getValue('pf-area');
    const version = FormBuilder.getValue('pf-version');
    const contact = FormBuilder.getValue('pf-contact');
    const gender  = FormBuilder.getValue('pf-gender');
    const days    = FormBuilder.getValue('pf-days');
    const budget  = FormBuilder.getValue('pf-budget');
    const address = FormBuilder.getValue('pf-address');
    const note    = FormBuilder.getValue('pf-note');

    let valid = true;
    if (!name)    { FormBuilder.showError('pf-name',    'নাম আবশ্যক'); valid = false; }
    if (!subject) { FormBuilder.showError('pf-subject', 'বিষয় আবশ্যক'); valid = false; }
    if (!cls)     { FormBuilder.showError('pf-cls',     'শ্রেণি আবশ্যক'); valid = false; }
    if (!area)    { FormBuilder.showError('pf-area',    'এলাকা আবশ্যক'); valid = false; }
    if (!contact) { FormBuilder.showError('pf-contact', 'যোগাযোগ নম্বর আবশ্যক'); valid = false; }
    else if (!_validateBDPhone(contact)) { FormBuilder.showError('pf-contact', 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (০১X-XXXXXXXX)'); valid = false; }
    if (!valid) return;

    FormBuilder.setLoading(true, 'pf-submit-btn');
    setTimeout(() => {
      const post = DataService.addPost({
        title: `${cls} শ্রেণির জন্য ${subject} শিক্ষক দরকার`,
        cls, subject, area, version, gender,
        days, budget, address, note, contact,
        studentName: name,
      });

      DataService.flush().then(ok => {
        if (!ok) {
          FormBuilder.setLoading(false, 'pf-submit-btn');
          UI.showToast('❌ ডেটা সেভ হয়নি। সার্ভার/ডাটাবেস চালু আছে কি না দেখুন।', 4000);
          return;
        }

        // Send email notification (non-blocking)
        if (typeof EmailService !== 'undefined') {
          EmailService.notifyPostRequest(post).catch(() => {});
        }

        FormBuilder.setLoading(false, 'pf-submit-btn');
        FormBuilder.reset('post-form-body');
        UI.showToast('✅ পোস্ট জমা হয়েছে! অনুমোদনের পর প্রকাশিত হবে।', 4000);
        setTimeout(() => UI.goPage('home'), 1500);
      });
    }, 500);
  }

  return { init, submit };
})();


// ─── Tutor Registration Form ──────────────────────────────────────────────────

const TutorFormPage = (() => {

  let _imageData = null;

  function init() {
    _imageData = null;
    const areas   = DataService.getAreas().filter(a => a !== 'সব');
    const mediums = DataService.getMediums().filter(m => m !== 'সব');

    const el = document.getElementById('tutor-form-body');
    if (!el) return;

    el.innerHTML = `
      ${FormBuilder.field('পুরো নাম', FormBuilder.textInput('tf-name', 'আপনার পুরো নাম'), true)}
      ${FormBuilder.row(
          FormBuilder.field('লিঙ্গ', FormBuilder.select('tf-gender', ['পুরুষ', 'মহিলা']), true),
          FormBuilder.field('এলাকা', FormBuilder.select('tf-area', areas), true)
        )}
      ${FormBuilder.field('পড়ানোর বিষয়', FormBuilder.textInput('tf-subjects', 'যেমন: গণিত, পদার্থ, রসায়ন'), true)}
      ${FormBuilder.row(
          FormBuilder.field('শ্রেণি', FormBuilder.textInput('tf-classes', 'যেমন: ৬ষ্ঠ - ১০ম'), true),
          FormBuilder.field('মাধ্যম', FormBuilder.select('tf-version', mediums))
        )}
      ${FormBuilder.field('শিক্ষাগত যোগ্যতা', FormBuilder.textInput('tf-qual', 'যেমন: বিএ (অনার্স), রাবি'), true)}
      ${FormBuilder.row(
          FormBuilder.field('অভিজ্ঞতা', FormBuilder.textInput('tf-exp', 'যেমন: ৩ বছর')),
          FormBuilder.field('মাসিক পারিশ্রমিক', FormBuilder.textInput('tf-fee', 'যেমন: ২০০০-৩০০০ টাকা'))
        )}
      ${FormBuilder.field('সংক্ষিপ্ত পরিচয়', FormBuilder.textarea('tf-bio', 'আপনার সম্পর্কে কিছু লিখুন...'))}

      ${FormBuilder.field('হোয়াটসঅ্যাপ নম্বর',
          FormBuilder.textInput('tf-whatsapp', '০১XXXXXXXXX', 'tel'), true,
          '<span style="color:var(--primary);font-size:12px;">আপনার হোয়াটসঅ্যাপ নম্বর দিন। এই নম্বরে আপনার সাথে যোগাযোগ করে আপনার শিক্ষক পোস্ট এপ্রুভ করা হবে।</span>'
        )}

      <div class="form-group">
        <label class="form-label">প্রোফাইল ছবি</label>
        <div id="img-upload-area" style="border:2px dashed var(--gray-200);border-radius:var(--radius-sm);
          padding:24px;text-align:center;cursor:pointer;background:var(--gray-50);position:relative;overflow:hidden;"
          onclick="document.getElementById('tf-img-input').click()">
          <div class="upload-placeholder" style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            <div style="font-size:36px;">📷</div>
            <div style="font-size:13px;color:var(--gray-500);font-weight:500;">ছবি বেছে নিন (JPG/PNG/WebP)</div>
            <div style="font-size:11px;color:var(--gray-400);">ক্যামেরা বা গ্যালারি থেকে আপলোড করুন</div>
          </div>
          <img id="tf-img-preview" src="" alt="preview"
            style="display:none;max-width:120px;max-height:120px;border-radius:50%;object-fit:cover;margin:0 auto;">
          <div id="tf-img-status" style="font-size:12px;margin-top:8px;color:var(--primary);display:none;"></div>
        </div>
        <input type="file" id="tf-img-input" accept="image/jpeg,image/jpg,image/png,image/webp"
          style="display:none;" onchange="TutorFormPage.handleImage(this)">
      </div>

      <div class="form-approval-notice">
        ℹ️ আবেদনটি অ্যাডমিন যাচাই করার পর আপনার প্রোফাইল প্রকাশিত হবে। হোয়াটসঅ্যাপে যোগাযোগ করা হবে।
      </div>
      ${FormBuilder.submitBtn('🎉 রেজিস্ট্রেশন জমা দিন', 'TutorFormPage.submit()', 'tf-submit-btn')}`;
  }

  function handleImage(input) {
    const file = input.files[0];
    if (!file) return;
    const status  = document.getElementById('tf-img-status');
    const preview = document.getElementById('tf-img-preview');
    const container = document.getElementById('tutor-form-body');
    const placeholder = container ? container.querySelector('.upload-placeholder') : null;
    status.style.display = 'block';
    status.style.color   = 'var(--primary)';
    status.textContent   = '⏳ ছবি সংকুচিত করা হচ্ছে...';
    _compressImage(file).then(dataUrl => {
      _imageData = dataUrl;
      preview.src = dataUrl;
      preview.style.display = 'block';
      if (placeholder) placeholder.style.display = 'none';
      status.textContent = '✅ ছবি প্রস্তুত';
      status.style.color = '#10B981';
    }).catch(err => {
      status.textContent = '❌ ' + err;
      status.style.color = '#EF4444';
      _imageData = null;
    });
  }

  function submit() {
    FormBuilder.clearErrors('tutor-form-body');
    const name     = FormBuilder.getValue('tf-name');
    const qual     = FormBuilder.getValue('tf-qual');
    const area     = FormBuilder.getValue('tf-area');
    const subjects = FormBuilder.getValue('tf-subjects');
    const classes  = FormBuilder.getValue('tf-classes');
    const version  = FormBuilder.getValue('tf-version');
    const exp      = FormBuilder.getValue('tf-exp');
    const fee      = FormBuilder.getValue('tf-fee');
    const bio      = FormBuilder.getValue('tf-bio');
    const whatsapp = FormBuilder.getValue('tf-whatsapp');
    const gender   = FormBuilder.getValue('tf-gender');

    let valid = true;
    if (!name)     { FormBuilder.showError('tf-name',     'নাম আবশ্যক'); valid = false; }
    if (!qual)     { FormBuilder.showError('tf-qual',     'শিক্ষাগত যোগ্যতা আবশ্যক'); valid = false; }
    if (!area)     { FormBuilder.showError('tf-area',     'এলাকা আবশ্যক'); valid = false; }
    if (!subjects) { FormBuilder.showError('tf-subjects', 'বিষয় আবশ্যক'); valid = false; }
    if (!classes)  { FormBuilder.showError('tf-classes',  'শ্রেণি আবশ্যক'); valid = false; }
    if (!whatsapp) { FormBuilder.showError('tf-whatsapp', 'হোয়াটসঅ্যাপ নম্বর আবশ্যক'); valid = false; }
    else if (!_validateBDPhone(whatsapp)) { FormBuilder.showError('tf-whatsapp', 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন'); valid = false; }
    if (!valid) return;

    FormBuilder.setLoading(true, 'tf-submit-btn');
    setTimeout(() => {
      const teacher = DataService.addTeacher({ name, qual, area, subjects, classes, version, exp, fee, bio, whatsapp, gender, image: _imageData });
      _imageData = null;

      DataService.flush().then(ok => {
        if (!ok) {
          FormBuilder.setLoading(false, 'tf-submit-btn');
          UI.showToast('❌ ডেটা সেভ হয়নি। সার্ভার/ডাটাবেস চালু আছে কি না দেখুন।', 4000);
          return;
        }

        // Send email notification (non-blocking)
        if (typeof EmailService !== 'undefined') {
          EmailService.notifyTeacherRequest(teacher).catch(() => {});
        }

        FormBuilder.setLoading(false, 'tf-submit-btn');
        FormBuilder.reset('tutor-form-body');
        UI.showToast('✅ রেজিস্ট্রেশন জমা হয়েছে! হোয়াটসঅ্যাপে যোগাযোগ করা হবে।', 4500);
        setTimeout(() => UI.goPage('home'), 1500);
      });
    }, 600);
  }

  return { init, submit, handleImage };
})();
