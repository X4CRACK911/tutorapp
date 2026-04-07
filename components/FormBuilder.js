/**
 * components/FormBuilder.js
 * -------------------------
 * Reusable form field builders.
 * No submit logic here — each form page handles its own submission.
 */

const FormBuilder = (() => {

  function field(label, inputHtml, required = false, helperHtml = '') {
    return `
      <div class="form-group">
        <label class="form-label">${label}${required ? ' <span style="color:#EF4444;">*</span>' : ''}</label>
        ${inputHtml}
        ${helperHtml ? `<div class="form-helper">${helperHtml}</div>` : ''}
      </div>`;
  }

  function textInput(id, placeholder, type = 'text', extraAttr = '') {
    return `<input class="form-input" id="${id}" type="${type}" placeholder="${placeholder}" ${extraAttr}>`;
  }

  function textarea(id, placeholder, rows = 3) {
    return `<textarea class="form-input" id="${id}" rows="${rows}" placeholder="${placeholder}"></textarea>`;
  }

  function select(id, options) {
    const opts = options.map(o => {
      const val   = typeof o === 'string' ? o : o.value;
      const label = typeof o === 'string' ? o : o.label;
      return `<option value="${val}">${label}</option>`;
    }).join('');
    return `<select class="form-input" id="${id}">${opts}</select>`;
  }

  function row(...fieldsHtml) {
    return `<div class="form-row">${fieldsHtml.join('')}</div>`;
  }

  function submitBtn(label, onClickFn, id = 'form-submit-btn') {
    return `<button type="button" class="submit-btn" id="${id}" onclick="${onClickFn}">${label}</button>`;
  }

  function setLoading(loading, id = 'form-submit-btn') {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = loading;
    if (loading) {
      btn.dataset.orig = btn.textContent;
      btn.textContent = '⏳ প্রক্রিয়া চলছে...';
    } else {
      btn.textContent = btn.dataset.orig || 'জমা দিন';
    }
  }

  function getValue(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function collect(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return {};
    const data = {};
    container.querySelectorAll('.form-input[id]').forEach(el => {
      data[el.id] = el.value;
    });
    return data;
  }

  function reset(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    clearErrors(containerId);
    container.querySelectorAll('.form-input').forEach(el => {
      if (el.tagName === 'SELECT') el.selectedIndex = 0;
      else el.value = '';
    });
    // Clear image preview if present
    const preview = container.querySelector('.img-preview');
    if (preview) preview.style.display = 'none';
    const uploadPlaceholder = container.querySelector('.upload-placeholder');
    if (uploadPlaceholder) uploadPlaceholder.style.display = 'flex';
    const fileInput = container.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = '';
    // Clear stored image data
    if (window._uploadedImageData) window._uploadedImageData = null;
  }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.borderColor = '#EF4444';
    const existing = el.parentNode.querySelector('.field-error');
    if (existing) existing.remove();
    const errEl = document.createElement('div');
    errEl.className = 'field-error';
    errEl.style.cssText = 'color:#EF4444;font-size:11px;margin-top:4px;';
    errEl.textContent = msg;
    el.parentNode.appendChild(errEl);
    el.focus();
  }

  function clearErrors(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.querySelectorAll('.form-input').forEach(el => el.style.borderColor = '');
    container.querySelectorAll('.field-error').forEach(el => el.remove());
  }

  return { field, textInput, textarea, select, row, submitBtn, setLoading, getValue, collect, reset, showError, clearErrors };
})();
