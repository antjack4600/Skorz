/**
 * Skorz UI shell: exports control metadata and wires the dock.
 * Compatible with legacy tests and pre-rendered dock markup.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
    module.exports.default = api;
  }
  if (root) root.SkorzUiShell = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const LANGS = [
    { id: 'en', label: 'English', flag: '🇺🇸', short: 'EN' },
    { id: 'my', label: 'မြန်မာ', flag: '🇲🇲', short: 'MY' },
    { id: 'zh', label: '中文', flag: '🇨🇳', short: 'ZH' },
    { id: 'vi', label: 'Tiếng Việt', flag: '🇻🇳', short: 'VI' },
    { id: 'th', label: 'ไทย', flag: '🇹🇭', short: 'TH' },
    { id: 'km', label: 'ខ្មែរ', flag: '🇰🇭', short: 'KM' },
    { id: 'id', label: 'Indonesia', flag: '🇮🇩', short: 'ID' },
    { id: 'ja', label: '日本語', flag: '🇯🇵', short: 'JA' },
    { id: 'lo', label: 'ລາວ', flag: '🇱🇦', short: 'LO' }
  ];

  const THEMES = [
    { id: 'blue', label: 'Blue', color: '#1273BF' },
    { id: 'purple', label: 'Purple', color: '#7025CE' },
    { id: 'navy', label: 'Navy', color: '#243A8F' },
    { id: 'green', label: 'Green', color: '#2E9B57' },
    { id: 'orange', label: 'Orange', color: '#FF851B' },
    { id: 'pink', label: 'Pink', color: '#E44785' },
    { id: 'teal', label: 'Teal', color: '#0C9A8B' },
    { id: 'red', label: 'Red', color: '#D94A4A' },
    { id: 'gold', label: 'Gold', color: '#D4A017' }
  ];

  const I18N = {};
  for (const l of LANGS) I18N[l.id] = { language: l.label, colors: 'Colors' };

  function wireUiShell(doc) {
    doc = doc || (typeof document !== 'undefined' ? document : null);
    if (!doc) return null;
    const container = doc.querySelector('.lang-color-btns');
    if (!container) return null;

    const storage = doc.defaultView && doc.defaultView.localStorage
      ? doc.defaultView.localStorage
      : (typeof localStorage !== 'undefined' ? localStorage : null);

    const allowedLangs = LANGS.map(l => l.id);
    const allowedThemes = THEMES.map(t => t.id);
    let savedLang = 'en';
    let savedTheme = 'purple';
    let savedMode = 'light';
    if (storage) {
      try { const v = storage.getItem('class-glasses-lang'); if (allowedLangs.includes(v)) savedLang = v; } catch {}
      try { const v = storage.getItem('class-glasses-theme'); if (allowedThemes.includes(v)) savedTheme = v; } catch {}
      try {
        const v = storage.getItem('class-glasses-mode');
        if (v === 'dark' || v === 'light') savedMode = v;
        const legacy = storage.getItem('skorz_color_mode');
        if (!v && (legacy === 'on' || legacy === 'off')) savedMode = legacy === 'on' ? 'dark' : 'light';
      } catch {}
    }

    function persist() {
      if (!storage) return;
      try { storage.setItem('class-glasses-lang', savedLang); } catch {}
      try { storage.setItem('class-glasses-theme', savedTheme); } catch {}
      try { storage.setItem('class-glasses-mode', savedMode); storage.setItem('skorz_color_mode', savedMode === 'dark' ? 'on' : 'off'); } catch {}
      // also keep pasms keys used by controls-init.js
      try { storage.setItem('pasms-lang', savedLang); storage.setItem('pasms-theme', savedTheme); storage.setItem('pasms-mode', savedMode); } catch {}
    }

    function applyState() {
      const html = doc.documentElement;
      if (html) {
        html.lang = savedLang;
        if (html.setAttribute) { html.setAttribute('data-theme', savedTheme); html.setAttribute('data-mode', savedMode); }
        if (html.style) html.style.colorScheme = savedMode;
      }
      try { if (doc.body && doc.body.classList && doc.body.classList.toggle) doc.body.classList.toggle('color-mode', savedMode === 'dark'); } catch {}
    }

    // Build controls if missing (legacy/test behavior)
    let swatchList = container.querySelector('#swatchList');
    let langList = container.querySelector('#langList');
    let modeBtn = container.querySelector('#modeToggle');
    const hasPreRendered = !!(container.querySelector('.color-btn-row') && container.querySelector('.lang-btn-row') && modeBtn);
    if (!hasPreRendered) {
      container.textContent = '';
      const dock = doc.createElement('div'); dock.className = 'controls-dock';
      const rows = doc.createElement('div'); rows.className = 'controls-rows';
      langList = doc.createElement('div'); langList.className = 'lang-btn-row control-row'; langList.id = 'langList';
      swatchList = doc.createElement('div'); swatchList.className = 'color-btn-row control-row'; swatchList.id = 'swatchList';
      rows.appendChild(swatchList); rows.appendChild(langList); dock.appendChild(rows);
      const actions = doc.createElement('div'); actions.className = 'dock-actions';
      modeBtn = doc.createElement('button'); modeBtn.id = 'modeToggle'; modeBtn.className = 'mode-toggle'; modeBtn.type = 'button';
      actions.appendChild(modeBtn); dock.appendChild(actions); container.appendChild(dock);

      for (const l of LANGS) {
        const b = doc.createElement('button');
        b.type = 'button'; b.className = 'lang-option lang-btn'; b.dataset.id = l.id; b.dataset.langSet = l.id;
        b.textContent = l.short; b.setAttribute('aria-checked', 'false'); b.setAttribute('aria-label', l.label);
        b.addEventListener('click', () => { savedLang = l.id; applyState(); persist(); sync(); });
        langList.appendChild(b);
      }
      for (const t of THEMES) {
        const b = doc.createElement('button');
        b.type = 'button'; b.className = 'swatch'; b.dataset.id = t.id; b.dataset.themeSet = t.id;
        b.setAttribute('aria-label', t.label); b.setAttribute('aria-checked', 'false');
        b.addEventListener('click', () => { savedTheme = t.id; applyState(); persist(); sync(); });
        swatchList.appendChild(b);
      }
      modeBtn.addEventListener('click', () => { savedMode = savedMode === 'dark' ? 'light' : 'dark'; applyState(); persist(); sync(); });
    } else {
      swatchList = swatchList || container.querySelector('.color-btn-row');
      langList = langList || container.querySelector('.lang-btn-row');
      // Ensure pre-rendered buttons carry ids/checked attrs expected by older code/tests where possible.
      container.querySelectorAll('.lang-btn[data-lang-set], .lang-option').forEach(btn => {
        if (!btn.dataset.id) btn.dataset.id = btn.dataset.langSet || btn.getAttribute('data-lang-set');
        if (!btn.getAttribute('aria-checked')) btn.setAttribute('aria-checked', 'false');
      });
      container.querySelectorAll('.swatch[data-theme-set], .swatch[data-id]').forEach(btn => {
        if (!btn.dataset.id) btn.dataset.id = btn.dataset.themeSet || btn.getAttribute('data-theme-set');
        if (!btn.getAttribute('aria-checked')) btn.setAttribute('aria-checked', 'false');
      });
    }

    function sync() {
      const langBtns = Array.from(container.querySelectorAll('.lang-option'))
        .concat(Array.from(container.querySelectorAll('.lang-btn')))
        .filter((btn, idx, all) => all.indexOf(btn) === idx);
      langBtns.forEach((btn) => {
        const id = btn.dataset.id || btn.dataset.langSet || (btn.getAttribute && btn.getAttribute('data-lang-set'));
        const on = id === savedLang;
        if (btn.setAttribute) { btn.setAttribute('aria-checked', on ? 'true' : 'false'); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
        if (btn.classList && btn.classList.toggle) btn.classList.toggle('active', on);
      });
      const swatches = container.querySelectorAll('.swatch');
      swatches.forEach((btn) => {
        const id = btn.dataset.id || btn.dataset.themeSet || (btn.getAttribute && btn.getAttribute('data-theme-set'));
        const on = id === savedTheme;
        if (btn.setAttribute) { btn.setAttribute('aria-checked', on ? 'true' : 'false'); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
        if (btn.classList && btn.classList.toggle) btn.classList.toggle('active', on);
      });
      if (modeBtn) {
        modeBtn.setAttribute('aria-pressed', savedMode === 'dark' ? 'true' : 'false');
        // Legacy test expects plain text symbols when built.
        if (!modeBtn.querySelector || !modeBtn.querySelector('.mode-icon')) {
          modeBtn.textContent = savedMode === 'dark' ? '\u2600' : '\u263E';
        } else {
          const icon = modeBtn.querySelector('.mode-icon');
          const label = modeBtn.querySelector('.action-label');
          if (icon) icon.textContent = savedMode === 'dark' ? '☀️' : '☾';
          if (label) label.textContent = savedMode === 'dark' ? 'Light' : 'Dark';
        }
      }
    }

    // Click delegation (supports pre-rendered markup)
    container.addEventListener('click', (ev) => {
      const t = ev && ev.target;
      const el = t && t.closest ? t : (t && t.parentNode && t.parentNode.closest ? t.parentNode : null);
      if (!el || !el.closest) return;
      const lang = el.closest('[data-lang-set], .lang-option');
      if (lang && container.contains(lang)) {
        const id = lang.dataset.langSet || lang.getAttribute('data-lang-set') || lang.dataset.id;
        if (allowedLangs.includes(id)) { savedLang = id; applyState(); persist(); sync(); }
        return;
      }
      const swatch = el.closest('.swatch[data-theme-set], .swatch[data-id]');
      if (swatch && container.contains(swatch)) {
        const id = swatch.dataset.themeSet || swatch.getAttribute('data-theme-set') || swatch.dataset.id;
        if (allowedThemes.includes(id)) { savedTheme = id; applyState(); persist(); sync(); }
        return;
      }
      const mode = el.closest('#modeToggle');
      if (mode && container.contains(mode)) {
        savedMode = savedMode === 'dark' ? 'light' : 'dark'; applyState(); persist(); sync();
      }
    });

    function handleArrow(items, getId, setId, ev) {
      if (!ev || !['ArrowRight','ArrowLeft','Home','End'].includes(ev.key)) return;
      ev.preventDefault && ev.preventDefault();
      const ids = items.map(getId).filter(Boolean);
      if (!ids.length) return;
      const active = items.find(b => b.getAttribute && b.getAttribute('aria-checked') === 'true') || items[0];
      let idx = Math.max(0, ids.indexOf(getId(active)));
      if (ev.key === 'ArrowRight') idx = (idx + 1) % ids.length;
      if (ev.key === 'ArrowLeft') idx = (idx - 1 + ids.length) % ids.length;
      if (ev.key === 'Home') idx = 0;
      if (ev.key === 'End') idx = ids.length - 1;
      setId(ids[idx]); applyState(); persist(); sync();
      const next = items.find(b => getId(b) === ids[idx]); next && next.focus && next.focus();
    }

    const langItems = () => Array.from(container.querySelectorAll('.lang-option'))
      .concat(Array.from(container.querySelectorAll('.lang-btn')))
      .filter((btn, idx, all) => all.indexOf(btn) === idx);
    const swatchItems = () => Array.from(container.querySelectorAll('.swatch'));
    const langListEl = container.querySelector('#langList') || container.querySelector('.lang-btn-row') || container;
    const swatchListEl = container.querySelector('#swatchList') || container.querySelector('.color-btn-row') || container;
    langListEl.addEventListener('keydown', (ev) => handleArrow(langItems(), b => b.dataset.id || b.dataset.langSet || b.getAttribute('data-lang-set'), id => { savedLang = id; }, ev));
    swatchListEl.addEventListener('keydown', (ev) => handleArrow(swatchItems(), b => b.dataset.id || b.dataset.themeSet || b.getAttribute('data-theme-set'), id => { savedTheme = id; }, ev));
    modeBtn && modeBtn.addEventListener('keydown', (ev) => {
      if (!ev) return;
      if (ev.key === 'Home') { ev.preventDefault && ev.preventDefault(); savedMode = 'light'; applyState(); persist(); sync(); }
      if (ev.key === 'End') { ev.preventDefault && ev.preventDefault(); savedMode = 'dark'; applyState(); persist(); sync(); }
    });

    applyState();
    sync();
    return { container, setLang(id){ savedLang=id; applyState(); persist(); sync(); }, setTheme(id){ savedTheme=id; applyState(); persist(); sync(); }, setMode(m){ savedMode=m; applyState(); persist(); sync(); } };
  }

  if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__skorzControlsInit && document.querySelector && document.querySelector('.lang-color-btns')) {
    try { wireUiShell(document); } catch (e) { /* don't break page */ }
  }

  if (typeof window !== 'undefined' && typeof window.showMessage !== 'function') {
    window.showMessage = function (text, type) {
      var el = document.getElementById('message');
      if (!el) return;
      el.textContent = String(text || '');
      el.className = 'message ' + (type || 'info');
    };
  }

  return { LANGS, THEMES, I18N, wireUiShell };
});
