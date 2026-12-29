/**
 * PASMS Exact Color & Language Button Implementation for Skorz
 * Replicates PASMS renderer.js color/button logic exactly
 * Handles color themes, language selection, dark mode, and persistence
 */

(function () {
  // ==================== THEMES & CONSTANTS ====================
  const THEMES = [
    { id: 'blue', label: 'Blue', color: '#168BE8' },
    { id: 'purple', label: 'Purple', color: '#7025CE' },
    { id: 'navy', label: 'Navy', color: '#101F55' },
    { id: 'green', label: 'Green', color: '#55B65D' },
    { id: 'orange', label: 'Orange', color: '#FF851B' },
    { id: 'pink', label: 'Pink', color: '#E44785' },
    { id: 'teal', label: 'Teal', color: '#0C9A8B' },
    { id: 'red', label: 'Red', color: '#D94A4A' }
  ];

  const THEME_KEY = 'pasms-theme';
  const MODE_KEY = 'pasms-mode';
  const DEFAULT_THEME = 'blue';
  const DEFAULT_MODE = 'light';

  const root = document.documentElement;
  const colorButtonRow = document.querySelector('#colorButtonRow');
  const langList = document.querySelector('#langButtonRow');
  const modeToggle = document.querySelector('#modeToggle');

  let currentTheme = DEFAULT_THEME;
  let currentMode = DEFAULT_MODE;
  let currentLang = 'en';

  // ==================== STORAGE UTILITIES ====================

  function writePref(key, value) {
    try { localStorage.setItem(key, value); } catch { /* preference remains in-memory */ }
    try {
      const patch = {};
      if (key === THEME_KEY) patch.theme = value;
      if (key === MODE_KEY) patch.mode = value;
      if (key === 'pasms-lang') patch.lang = value;
      if (Object.keys(patch).length) window.sms?.setUiPrefs?.(patch)?.catch?.(() => {});
    } catch { /* localStorage persistence remains */ }
  }

  function readPref(key, fallback, allowed = null) {
    try { 
      const value = localStorage.getItem(key); 
      return value && (!allowed || allowed.includes(value)) ? value : fallback; 
    } catch { return fallback; }
  }

  async function loadStoredUiPrefs() {
    try {
      const prefs = await window.sms?.getUiPrefs?.();
      if (!prefs || typeof prefs !== 'object') return;
      if (typeof prefs.theme === 'string') { try { localStorage.setItem(THEME_KEY, prefs.theme); } catch {} }
      if (typeof prefs.mode === 'string') { try { localStorage.setItem(MODE_KEY, prefs.mode); } catch {} }
      if (typeof prefs.lang === 'string') { try { localStorage.setItem('pasms-lang', prefs.lang); } catch {} }
    } catch { /* keep localStorage values */ }
  }

  function applySavedColor() {
    currentTheme = readPref(THEME_KEY, DEFAULT_THEME, THEMES.map((th) => th.id));
    currentMode = readPref(MODE_KEY, DEFAULT_MODE, ['light', 'dark']);
    root.setAttribute('data-theme', currentTheme);
    root.setAttribute('data-mode', currentMode);
    renderColorFace();
  }

  function applyColorTheme(themeId, mode = currentMode) {
    currentTheme = THEMES.some((th) => th.id === themeId) ? themeId : DEFAULT_THEME;
    currentMode = mode === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', currentTheme);
    root.setAttribute('data-mode', currentMode);
    writePref(THEME_KEY, currentTheme);
    writePref(MODE_KEY, currentMode);
    renderColorFace();
    return { theme: currentTheme, mode: currentMode };
  }

  function setLang(lang) {
    currentLang = LANGS.some((l) => l.id === lang) ? lang : 'en';
    root.lang = currentLang;
    writePref('pasms-lang', currentLang);
    renderLanguageFace();
    return currentLang;
  }

  function restoreLang() {
    const saved = readPref('pasms-lang', 'en', LANGS.map((l) => l.id));
    return saved;
  }

  function renderColorFace() {
    // Update color swatch active states
    const swatches = document.querySelectorAll('.color-btn-row .swatch');
    swatches.forEach(swatch => {
      swatch.classList.toggle('active', swatch.getAttribute('data-theme-set') === currentTheme);
    });
    
    // Update mode toggle state
    if (modeToggle) {
      modeToggle.setAttribute('aria-pressed', currentMode === 'dark');
    }
    
    // Update language button active states
    const langBtns = document.querySelectorAll('.lang-btn-row .lang-btn');
    langBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-set') === currentLang);
    });
  }

  function renderLanguageFace() {
    const langBtns = document.querySelectorAll('.lang-btn-row .lang-btn');
    langBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-set') === currentLang);
    });
  }

  // ==================== INITIALIZATION ====================

  try {
    // Load stored preferences on startup
    await loadStoredUiPrefs();
    applySavedColor();
    currentLang = restoreLang();
    renderColorRow();
    renderLanguageFace();
    renderColorFace();
  } catch (e) {
    // Fallback gracefully if storage is restricted
    try {
      root.setAttribute('data-theme', DEFAULT_THEME);
      root.setAttribute('data-mode', DEFAULT_MODE);
      root.lang = 'en';
    } catch (e2) {}
  }

  // ==================== RENDER COLOR ROW ====================

  function renderColorRow() {
    if (!colorButtonRow) return;
    // Clear existing buttons
    colorButtonRow.innerHTML = '';
    
    // Create color buttons from THEMES array
    THEMES.forEach(th => {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.className = 'swatch';
      swatch.setAttribute('data-theme-set', th.id);
      swatch.title = th.label;
      swatch.setAttribute('aria-label', `${th.label} theme`);
      swatch.setAttribute('aria-pressed', String(th.id === currentTheme));
      
      // Add click handler
      swatch.addEventListener('click', () => {
        applyColorTheme(swatch.dataset.themeSet, currentMode);
      });
      
      colorButtonRow.appendChild(swatch);
    });
  }

  // ==================== LANGUAGE BUTTONS ====================

  // LANGS array - 9 languages with scripts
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

  // Render language buttons
  function renderLangList() {
    if (!langList) return;
    langList.innerHTML = '';
    
    LANGS.forEach(lang => {
      const langBtn = document.createElement('button');
      langBtn.type = 'button';
      langBtn.className = 'lang-btn';
      langBtn.setAttribute('data-lang-set', lang.id);
      langBtn.setAttribute('aria-label', `${lang.label}`);
      
      // Build button content: flag emoji + short code
      const flagSpan = document.createElement('span');
      flagSpan.className = 'lang-option-flag';
      flagSpan.textContent = lang.flag;
      
      const shortSpan = document.createElement('span');
      shortSpan.className = 'lang-short';
      shortSpan.textContent = lang.short;
      
      langBtn.appendChild(flagSpan);
      langBtn.appendChild(shortSpan);
      
      // Add click handler
      langBtn.addEventListener('click', () => {
        setLang(lang.id);
      });
      
      langList.appendChild(langBtn);
    });
  }

  // Initialize language buttons on startup
  renderLangList();

  // Add click handler for language buttons (document-level delegation)
  document.addEventListener('click', (ev) => {
    const target = ev.target;
    if (!target || !target.closest) return;
    
    const langBtn = target.closest('[data-lang-set]');
    if (langBtn) {
      setLang(langBtn.dataset.langSet);
      return;
    }
    
    const swatch = target.closest('[data-theme-set].swatch');
    if (swatch) {
      applyColorTheme(swatch.dataset.themeSet, currentMode);
      return;
    }
  });
})();