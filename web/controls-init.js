/**
 * Skorz control dock behavior: color theme, language, dark/light mode.
 * Persists to localStorage and (when available) window.sms UI prefs.
 */
(function () {
  'use strict';

  const THEMES = ['blue', 'purple', 'navy', 'green', 'orange', 'pink', 'teal', 'red', 'gold'];
  const LANGS = ['en', 'my', 'zh', 'vi', 'th', 'km', 'id', 'ja', 'lo'];
  const THEME_KEY = 'pasms-theme';
  const MODE_KEY = 'pasms-mode';
  const LANG_KEY = 'pasms-lang';
  const DEFAULT_THEME = 'purple';
  const DEFAULT_MODE = 'dark';
  const DEFAULT_LANG = 'en';

  const root = document.documentElement;

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  }

  function readPref(key, fallback, allowed) {
    const value = safeGet(key);
    return value && allowed.includes(value) ? value : fallback;
  }

  function writePref(key, value) {
    safeSet(key, value);
    try {
      const patch = {};
      if (key === THEME_KEY) patch.theme = value;
      if (key === MODE_KEY) patch.mode = value;
      if (key === LANG_KEY) patch.lang = value;
      if (Object.keys(patch).length) window.sms?.setUiPrefs?.(patch)?.catch?.(() => {});
    } catch { /* local persistence remains */ }
  }

  let currentTheme = readPref(THEME_KEY, DEFAULT_THEME, THEMES);
  let currentMode = readPref(MODE_KEY, DEFAULT_MODE, ['light', 'dark']);
  let currentLang = readPref(LANG_KEY, DEFAULT_LANG, LANGS);

  function applyState() {
    root.setAttribute('data-theme', currentTheme);
    root.setAttribute('data-mode', currentMode);
    root.lang = currentLang;
    root.style.colorScheme = currentMode;
    render();
  }

  function t(key) { return window.SkorzI18n?.t?.(currentLang, key) || null; }

  function render() {
    const isFile = window.location.protocol === 'file:';
    root.setAttribute('data-logo-mode', isFile ? 'img' : 'use');
    document.querySelectorAll('.brand-svg use').forEach((use) => {
      if (isFile) {
        if (!use.dataset.logoHref) use.dataset.logoHref = use.getAttribute('href') || 'skorz_logo.svg#icon';
        use.removeAttribute('href');
      } else if (use.dataset.logoHref) {
        use.setAttribute('href', use.dataset.logoHref);
      }
    });
    document.querySelectorAll('.brand-img').forEach((img) => {
      const next = currentMode === 'dark' ? 'skorz_logo_light.svg' : 'skorz_logo.svg';
      if (!img.getAttribute('src') || !img.getAttribute('src').endsWith(next)) img.setAttribute('src', next);
    });
    document.querySelectorAll('.color-btn-row .swatch[data-theme-set]').forEach((btn) => {
      const active = btn.getAttribute('data-theme-set') === currentTheme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('.lang-btn-row .lang-btn[data-lang-set]').forEach((btn) => {
      const active = btn.getAttribute('data-lang-set') === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    window.SkorzI18n?.apply?.(currentLang);
    const modeToggle = document.getElementById('modeToggle');
    if (modeToggle) {
      const dark = currentMode === 'dark';
      modeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
      const lightLabel = t('mode.light') || 'Light';
      const darkLabel = t('mode.dark') || 'Dark';
      const nextLabel = dark ? lightLabel : darkLabel;
      modeToggle.setAttribute('aria-label', dark ? (t('mode.light') || 'Switch to light mode') : (t('mode.dark') || 'Switch to dark mode'));
      modeToggle.setAttribute('title', dark ? (t('mode.light') || 'Switch to light mode') : (t('mode.dark') || 'Switch to dark mode'));
      const icon = modeToggle.querySelector('.mode-icon');
      const label = modeToggle.querySelector('.action-label');
      if (icon) icon.textContent = dark ? '☀️' : '☾';
      if (label) label.textContent = nextLabel;
    }
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      const logoutLabel = t('logout') || 'Log out';
      logoutBtn.setAttribute('aria-label', logoutLabel);
      logoutBtn.setAttribute('title', logoutLabel);
      const label = logoutBtn.querySelector('.action-label');
      if (label) label.textContent = logoutLabel;
    }
  }

  function setTheme(theme) {
    if (!THEMES.includes(theme)) return;
    currentTheme = theme;
    root.setAttribute('data-theme', currentTheme);
    writePref(THEME_KEY, currentTheme);
    render();
  }

  function setLang(lang) {
    if (!LANGS.includes(lang)) return;
    currentLang = lang;
    root.lang = currentLang;
    writePref(LANG_KEY, currentLang);
    render();
  }

  function toggleMode() {
    currentMode = currentMode === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-mode', currentMode);
    root.style.colorScheme = currentMode;
    writePref(MODE_KEY, currentMode);
    render();
  }

  async function loadStoredUiPrefs() {
    try {
      const prefs = await window.sms?.getUiPrefs?.();
      if (!prefs || typeof prefs !== 'object') return;
      if (THEMES.includes(prefs.theme)) { currentTheme = prefs.theme; safeSet(THEME_KEY, prefs.theme); }
      if (['light', 'dark'].includes(prefs.mode)) { currentMode = prefs.mode; safeSet(MODE_KEY, prefs.mode); }
      if (LANGS.includes(prefs.lang)) { currentLang = prefs.lang; safeSet(LANG_KEY, prefs.lang); }
    } catch { /* ignore */ }
  }

  document.addEventListener('click', (ev) => {
    const target = ev.target instanceof Element ? ev.target : null;
    if (!target) return;

    const swatch = target.closest('[data-theme-set]');
    if (swatch) {
      setTheme(swatch.getAttribute('data-theme-set'));
      return;
    }
    const langBtn = target.closest('[data-lang-set]');
    if (langBtn) {
      setLang(langBtn.getAttribute('data-lang-set'));
      return;
    }
    const modeBtn = target.closest('#modeToggle');
    if (modeBtn) {
      toggleMode();
      return;
    }
    const logoutBtn = target.closest('#logoutBtn');
    if (logoutBtn) {
      ev.preventDefault();
      try {
        if (window.sms?.logout) {
          window.sms.logout().catch(() => {});
        }
      } catch { /* ignore */ }
      try {
        localStorage.removeItem('pasms-user');
        sessionStorage.clear();
      } catch { /* ignore */ }
      const msg = document.getElementById('shellMessage') || document.getElementById('message');
      if (msg) {
        msg.textContent = (window.SkorzI18n?.t?.(currentLang, 'loggedOut')) || 'Logged out on this device.';
        msg.className = 'message info';
        msg.hidden = false;
        clearTimeout(msg._hideTimer);
        msg._hideTimer = setTimeout(() => { msg.hidden = true; }, 4000);
      } else {
        window.location.href = 'index.html';
      }
    }
  });

  window.__skorzControlsInit = true;
  // Apply immediately (script is in head) then hydrate async prefs.
  applyState();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { applyState(); loadStoredUiPrefs().then(applyState); }, { once: true });
  } else {
    loadStoredUiPrefs().then(applyState);
  }
})();
