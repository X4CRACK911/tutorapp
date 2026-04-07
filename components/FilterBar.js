/**
 * components/FilterBar.js
 * -----------------------
 * Reusable horizontal filter chip bar.
 */

const FilterBar = (() => {

  function render(containerId, filters, activeKey, onSelect) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = filters.map(f => {
      const key   = typeof f === 'string' ? f : f.key;
      const label = typeof f === 'string' ? f : (f.label || f.key);
      const isActive = key === activeKey ? ' active' : '';
      return `<button class="filter-chip${isActive}" data-key="${key}"
        onclick="_FilterBarClick('${containerId}', this, '${key}')">${label}</button>`;
    }).join('');

    container._filterCallback = onSelect;
  }

  return { render };
})();

function _FilterBarClick(containerId, btn, key) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  if (typeof container._filterCallback === 'function') container._filterCallback(key);
}
