/**
 * pages/teachers.js — Teachers page with full filters + result count
 */
const TeachersPage = (() => {
  let _filters = { area:'সব', subject:'সব', cls:'সব', version:'সব', avail:'সব', featured:'সব', isVerified:'সব', isPremium:'সব' };

  function init() { _renderFilterBars(); render(); }

  function _renderFilterBars() {
    const areas   = DataService.getAreas();
    const mediums = ['সব', ...DataService.getMediums()];
    const subjects= ['সব', ...DataService.getSubjects()];
    const bar = document.getElementById('teacher-filter-bar');
    if (!bar) return;
    bar.innerHTML = `
      <div class="filter-scroll-row" id="tf-area"></div>
      <div class="filter-scroll-row" id="tf-subject"></div>
      <div class="filter-scroll-row" style="padding:0 12px 10px;gap:8px;display:flex;flex-wrap:wrap;">
        <select class="filter-select" onchange="TeachersPage.setFilter('version',this.value)">
          ${mediums.map(m=>`<option value="${m}"${_filters.version===m?' selected':''}>${m==='সব'?'সব মাধ্যম':m+' মিডিয়াম'}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="TeachersPage.setFilter('avail',this.value)">
          <option value="সব"${_filters.avail==='সব'?' selected':''}>সব অবস্থা</option>
          <option value="available"${_filters.avail==='available'?' selected':''}>✅ পড়াচ্ছেন</option>
          <option value="busy"${_filters.avail==='busy'?' selected':''}>⏸ ব্যস্ত</option>
        </select>
        <select class="filter-select" onchange="TeachersPage.setFilter('featured',this.value)">
          <option value="সব"${_filters.featured==='সব'?' selected':''}>সব শিক্ষক</option>
          <option value="featured"${_filters.featured==='featured'?' selected':''}>⭐ ফিচার্ড</option>
        </select>
        <select class="filter-select" onchange="TeachersPage.setFilter('isVerified',this.value)">
          <option value="সব"${_filters.isVerified==='সব'?' selected':''}>সব যাচাইকৃত</option>
          <option value="verified"${_filters.isVerified==='verified'?' selected':''}>✅ যাচাইকৃত</option>
        </select>
        <select class="filter-select" onchange="TeachersPage.setFilter('isPremium',this.value)">
          <option value="সব"${_filters.isPremium==='সব'?' selected':''}>সব প্রিমিয়াম</option>
          <option value="premium"${_filters.isPremium==='premium'?' selected':''}>✨ প্রিমিয়াম</option>
        </select>
      </div>`;
    FilterBar.render('tf-area', areas.map(a=>({key:a,label:a==='সব'?'🗺️ সব':'📍 '+a})), 'সব', k=>{_filters.area=k;render();});
    FilterBar.render('tf-subject', subjects.map(s=>({key:s,label:s})), 'সব', k=>{_filters.subject=k;render();});
  }

  function setArea(area) {
    _filters.area = area;
    document.querySelectorAll('#tf-area .filter-chip').forEach(c=>c.classList.toggle('active', c.dataset.key===area));
    render();
  }

  function setFilter(key, val) { _filters[key]=val; render(); }

  function render() {
    const query = document.getElementById('teacher-search')?.value||'';
    const el    = document.getElementById('teacher-list');
    const cbar  = document.getElementById('teacher-count-bar');
    const clearBtn = document.getElementById('tclear');
    if (clearBtn) clearBtn.style.display = query ? 'block' : 'none';
    if (!el) return;

    const list = DataService.filterTeachers({..._filters, query});
    if (cbar) {
      const bn = n => String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
      cbar.textContent = list.length ? `${bn(list.length)} জন শিক্ষক পাওয়া গেছে` : '';
    }
    if (!list.length) {
      el.innerHTML = UI.emptyState('🔍','কোনো শিক্ষক পাওয়া যায়নি','ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন');
      return;
    }
    el.innerHTML = list.map(t => TeacherCard.list(t)).join('');
  }

  return { init, render, setArea, setFilter };
})();
