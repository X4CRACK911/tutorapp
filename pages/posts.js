/**
 * pages/posts.js — Posts page with full filters + result count
 */
const PostsPage = (() => {
  let _filters = { area:'সব', cls:'সব', subject:'সব', version:'সব' };

  function init() { _renderFilterBars(); render(); }

  function _renderFilterBars() {
    const areas   = DataService.getAreas();
    const mediums = ['সব', ...DataService.getMediums()];
    const classes = ['সব', ...DataService.getClasses()];
    const subjects= ['সব', ...DataService.getSubjects()];
    const bar = document.getElementById('post-filter-bar');
    if (!bar) return;
    bar.innerHTML = `
      <div class="filter-scroll-row" id="pf-area"></div>
      <div class="filter-scroll-row" style="padding:0 12px 10px;gap:8px;display:flex;flex-wrap:wrap;">
        <select class="filter-select" onchange="PostsPage.setFilter('cls',this.value)">
          ${classes.map(c=>`<option value="${c}"${_filters.cls===c?' selected':''}>${c==='সব'?'সব শ্রেণি':c+' শ্রেণি'}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="PostsPage.setFilter('subject',this.value)">
          ${subjects.map(s=>`<option value="${s}"${_filters.subject===s?' selected':''}>${s==='সব'?'সব বিষয়':s}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="PostsPage.setFilter('version',this.value)">
          ${mediums.map(m=>`<option value="${m}"${_filters.version===m?' selected':''}>${m==='সব'?'সব মাধ্যম':m+' মিডিয়াম'}</option>`).join('')}
        </select>
      </div>`;
    FilterBar.render('pf-area', areas.map(a=>({key:a,label:a==='সব'?'🗺️ সব':'📍 '+a})), 'সব', k=>{_filters.area=k;render();});
  }

  function setFilter(key, val) { _filters[key]=val; render(); }

  function render() {
    const query  = document.getElementById('post-search')?.value||'';
    const el     = document.getElementById('posts-list');
    const cbar   = document.getElementById('post-count-bar');
    const clearBtn = document.getElementById('pclear');
    if (clearBtn) clearBtn.style.display = query ? 'block' : 'none';
    if (!el) return;

    const list = DataService.filterPosts({..._filters, query});
    if (cbar) {
      const bn = n => String(n).split('').map(d=>'০১২৩৪৫৬৭৮৯'[d]||d).join('');
      cbar.textContent = list.length ? `${bn(list.length)} টি পোস্ট পাওয়া গেছে` : '';
    }
    if (!list.length) {
      el.innerHTML = UI.emptyState('📋','কোনো পোস্ট পাওয়া যায়নি','অন্য ফিল্টার ব্যবহার করুন');
      return;
    }
    el.innerHTML = list.map(p => PostCard.full(p)).join('');
  }

  return { init, render, setFilter };
})();
