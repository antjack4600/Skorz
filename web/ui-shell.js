/**
 * Shared UI shell behavior (language/color toggles).
 * Kept separate so pages can use a strict CSP without inline scripts.
 * Creates the Three Controls (language, color theme, light/dark mode)
 * fixed-top-right dock if not already present in the DOM.
 */
function wireUiShell() {
  'use strict';
  var d = typeof document !== 'undefined' ? document : null;
  if (!d) return null;

  var container = d.querySelector('.lang-color-btns');
  if (!container) return null;

  var storage = d.defaultView && d.defaultView.localStorage
    ? d.defaultView.localStorage
    : (typeof localStorage !== 'undefined' ? localStorage : null);

  // Build allowed lists from the Three Controls data structures
  var allowedLangs = LANGS.map(function (l) { return l.id; });
  var allowedThemes = THEMES.map(function (t) { return t.id; });

  // Read saved preferences (with graceful fallbacks)
  var savedLang = 'en';
  var savedTheme = 'purple';
  var savedMode = 'light';

  if (storage) {
    try { savedLang = storage.getItem('class-glasses-lang') || 'en'; } catch { /* ignore */ }
    try { savedTheme = storage.getItem('class-glasses-theme') || 'purple'; } catch { /* ignore */ }
    try {
      var legacyMode = storage.getItem('skorz_color_mode') === 'on' ? 'dark' : null;
      savedMode = legacyMode || d.documentElement.getAttribute('data-mode') || 'light';
    } catch { /* ignore */ }
  }

  // Apply initial state from saved preferences
  function applyInitialState() {
    var html = d.documentElement;
    html.setAttribute('lang', savedLang);
    html.setAttribute('data-theme', savedTheme);
    html.setAttribute('data-mode', savedMode);
    html.style.colorScheme = savedMode;
  }

  // Set the language language code on <html> and update UI
  function setLang(langId) {
    var html = d.documentElement;
    html.setAttribute('lang', langId);
    // Save preference
    if (storage) {
      try { storage.setItem('class-glasses-lang', langId); } catch { /* ignore */ }
    }
    // Update language label on the active button
    var buttons = langList.querySelectorAll('.lang-option');
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-checked', btn.dataset.id === langId ? 'true' : 'false');
    });
    // Show message if available
    if (typeof window.showMessage === 'function') {
      window.showMessage('Language changed to ' + langId.toUpperCase());
    }
  }

  // Set the color theme on <html> and update UI
  function setTheme(themeId) {
    var html = d.documentElement;
    html.setAttribute('data-theme', themeId);
    // Save preference
    if (storage) {
      try { storage.setItem('class-glasses-theme', themeId); } catch { /* ignore */ }
    }
    // Update swatch checked state
    var swatches = swatchList.querySelectorAll('.swatch');
    swatches.forEach(function (btn) {
      btn.setAttribute('aria-checked', btn.dataset.id === themeId ? 'true' : 'false');
    });
    // Show message if available
    if (typeof window.showMessage === 'function') {
      window.showMessage('Theme changed to ' + themeId);
    }
  }

  // Set light/dark mode
  function setMode(mode) {
    var html = d.documentElement;
    html.setAttribute('data-mode', mode);
    html.style.colorScheme = mode;
    // Save preference
    if (storage) {
      try {
        localStorage.setItem('skorz_color_mode', mode === 'dark' ? 'on' : 'off');
      } catch { /* ignore */ }
    }
    // Update mode toggle button
    var modeBtn = d.querySelector('#modeToggle');
    if (modeBtn) {
      modeBtn.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
    }
    // Show message if available
    if (typeof window.showMessage === 'function') {
      window.showMessage(mode === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
    }
  }

  // Initialize: apply saved state and build the control buttons
  applyInitialState();

  // =====================================================
  // Language row construction
  // =====================================================
  var langRow = d.createElement('div');
  langRow.className = 'control-row';
  langRow.setAttribute('aria-labelledby', 'langRowTitle');

  var langTitle = d.createElement('div');
  langTitle.className = 'control-row-title';
  langTitle.id = 'langRowTitle';
  langTitle.textContent = 'Language';
  langRow.appendChild(langTitle);

  var langList = d.createElement('div');
  langList.className = 'flag-row';
  langList.id = 'langList';
  langList.setAttribute('role', 'radiogroup');
  langList.setAttribute('aria-labelledby', 'langRowTitle');
  langRow.appendChild(langList);

  // Build language buttons from LANGS array
  LANGS.forEach(function (l) {
    var btn = d.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-option';
    btn.dataset.id = l.id;
    btn.setAttribute('role', 'radio');
    btn.title = l.label;
    btn.setAttribute('aria-label', l.label);

    var flagSpan = d.createElement('span');
    flagSpan.className = 'lang-option-flag';
    flagSpan.setAttribute('aria-hidden', 'true');
    flagSpan.textContent = l.flag;

    var codeSpan = d.createElement('span');
    codeSpan.className = 'lang-option-code';
    codeSpan.setAttribute('aria-hidden', 'true');
    codeSpan.textContent = l.short;

    var checkSpan = d.createElement('span');
    checkSpan.className = 'lang-check';
    checkSpan.setAttribute('aria-hidden', 'true');
    checkSpan.textContent = '\u2713';

    btn.appendChild(flagSpan);
    btn.appendChild(codeSpan);
    btn.appendChild(checkSpan);

    // Set initial checked state
    btn.setAttribute('aria-checked', l.id === savedLang ? 'true' : 'false');

    btn.addEventListener('click', function () { setLang(l.id); });
    langList.appendChild(btn);
  });

  // =====================================================
  // Color row construction
  // =====================================================
  var colorRow = d.createElement('div');
  colorRow.className = 'control-row';
  colorRow.setAttribute('aria-labelledby', 'colorRowTitle');

  var colorTitle = d.createElement('div');
  colorTitle.className = 'control-row-title';
  colorTitle.id = 'colorRowTitle';
  colorTitle.textContent = 'Colors';
  colorRow.appendChild(colorTitle);

  var colorWrap = d.createElement('div');
  colorWrap.className = 'color-row-wrap';

  var swatchList = d.createElement('div');
  swatchList.className = 'theme-swatches';
  swatchList.id = 'swatchList';
  swatchList.setAttribute('role', 'radiogroup');
  swatchList.setAttribute('aria-labelledby', 'colorRowTitle');
  colorWrap.appendChild(swatchList);

  // Build color swatches from THEMES array
  THEMES.forEach(function (item) {
    var btn = d.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.dataset.id = item.id;
    btn.style.setProperty('--swatch-color', item.color);
    btn.title = item.label;
    btn.setAttribute('aria-label', item.label + ' theme');

    var checkSpan = d.createElement('span');
    checkSpan.className = 'swatch-check';
    checkSpan.setAttribute('aria-hidden', 'true');
    checkSpan.textContent = '\u2713';

    btn.appendChild(checkSpan);

    // Set initial checked state
    btn.setAttribute('aria-checked', item.id === savedTheme ? 'true' : 'false');

    btn.addEventListener('click', function () { setTheme(item.id); });
    swatchList.appendChild(btn);
  });

  // Mode toggle button
  var modeBtn = d.createElement('button');
  modeBtn.type = 'button';
  modeBtn.id = 'modeToggle';
  modeBtn.className = 'mode-toggle';
  modeBtn.setAttribute('role', 'switch');
  modeBtn.setAttribute('aria-pressed', savedMode === 'dark' ? 'true' : 'false');
  modeBtn.title = savedMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  modeBtn.innerHTML = savedMode === 'dark' ? '🌙' : '☀️';
  colorWrap.appendChild(modeBtn);

  colorRow.appendChild(colorWrap);
  container.appendChild(langRow);
  container.appendChild(colorRow);

  // Language navigation
  langList.addEventListener('keydown', function (e) {
    var buttons = langList.querySelectorAll('.lang-option');
    var focusedIdx = Array.from(buttons).findIndex(function (b) { return document.activeElement === b; });
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      var next = focusedIdx < buttons.length - 1 ? focusedIdx + 1 : 0;
      buttons[next].focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      var prev = focusedIdx > 0 ? focusedIdx - 1 : buttons.length - 1;
      buttons[prev].focus();
    }
  });

  // Color navigation
  swatchList.addEventListener('keydown', function (e) {
    var buttons = swatchList.querySelectorAll('.swatch');
    var focusedIdx = Array.from(buttons).findIndex(function (b) { return document.activeElement === b; });
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      var next = focusedIdx < buttons.length - 1 ? focusedIdx + 1 : 0;
      buttons[next].focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      var prev = focusedIdx > 0 ? focusedIdx - 1 : buttons.length - 1;
      buttons[prev].focus();
    }
  });

  // Mode focus navigation
  modeBtn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setMode(savedMode === 'dark' ? 'light' : 'dark');
    }
  });

  return {
    state: {
      lang: savedLang,
      theme: savedTheme,
      mode: savedMode,
    },
    setLang: setLang,
    setTheme: setTheme,
    setMode: setMode,
  };
}

// Three Controls data structures for PASMS ecosystem
// Three Controls data structures for PASMS ecosystem
var LANGS = [
  { id: 'en', label: 'English', flag: '\uD83C\uDDFA\uD83C\uDDF8', short: 'EN' },
  { id: 'my', label: '\u1019\u103C\u1014\u103A\u1019\u102C', flag: '\uD83C\uDDF2\uD83C\uDDF2', short: 'MY' },
  { id: 'zh', label: '\u4E2D\u6587', flag: '\uD83C\uDDE8\uD83C\uDDF3', short: 'ZH' },
  { id: 'vi', label: 'Ti\u1EBFng Vi\u1EC7t', flag: '\uD83C\uDDFB\uD83C\uDDF3', short: 'VI' },
  { id: 'th', label: '\u0E44\u0E17\u0E22', flag: '\uD83C\uDDF9\uD83C\uDDED', short: 'TH' },
  { id: 'km', label: '\u1781\u17D2\u1798\u17C2\u179A', flag: '\uD83C\uDDF0\uD83C\uDDED', short: 'KM' },
  { id: 'id', label: 'Indonesia', flag: '\uD83C\uDDEE\uD83C\uDDE9', short: 'ID' },
  { id: 'ja', label: '\u65E5\u672C\u8A9E', flag: '\uD83C\uDDEF\uD83C\uDDF5', short: 'JA' },
  { id: 'lo', label: '\u0EA5\u0EB2\u0EA7', flag: '\uD83C\uDDF1\uD83C\uDDE6', short: 'LO' },
];

var THEMES = [
  { id: 'blue',   label: 'Blue',   color: '#168BE8' },
  { id: 'purple', label: 'Purple', color: '#7025CE' },
  { id: 'navy',   label: 'Navy',   color: '#101F55' },
  { id: 'green',  label: 'Green',  color: '#55B65D' },
  { id: 'orange', label: 'Orange', color: '#FF851B' },
  { id: 'pink',   label: 'Pink',   color: '#E44785' },
  { id: 'teal',   label: 'Teal',   color: '#0C9A8B' },
  { id: 'red',    label: 'Red',    color: '#D94A4A' },
  { id: 'gold',   label: 'Gold',   color: '#FFD700' },
];

var I18N = {
  en: {
    language: 'Language',
    colors: 'Colors (color-blind friendly)',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
    navHome: 'Home',
    navAssignment: 'Assignment',
    navCapture: 'Capture work',
    navReview: 'Review',
    langChanged: 'Language changed to ',
    themeChanged: 'Theme changed to ',
    darkEnabled: 'Dark mode enabled',
    lightEnabled: 'Light mode enabled',
    heroTitle: 'Grade student work, keep teachers in control.',
    heroStart: 'Start grading',
  },
  my: {
    language: '\u1019\u103C\u1014\u103A\u1019\u102C',
    colors: '\u0e44\u0e17\u0e22 (\u0e04\u0e25\u0e34\u0e2d\u0e19\u0e40\u0e28\u0e30\u0e40\u0e24)',
    switchToDark: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e19\u0e40',
    switchToLight: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e39\u0e19\u0e30\u0e19\u0e40',
    navHome: '\u1019\u103C\u1014\u103A\u1019\u102C',
    navAssignment: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e19\u0e40',
    navCapture: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e19\u0e40',
    navReview: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e19\u0e40',
    langChanged: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e07\u0e2a\u0e39\u0e19\u0e30\u0e19\u0e40\u0e2d ',
    themeChanged: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e07\u0e2a\u0e39\u0e19\u0e30\u0e19\u0e40\u0e2d ',
    darkEnabled: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e07\u0e2a\u0e39\u0e19\u0e30\u0e19\u0e40\u0e17\u0e28\u0e34\u0e19\u0e30\u0e40\u0e19\u0e30\u0e40\u0e2d ',
    lightEnabled: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e17\u0e28\u0e34\u0e19\u0e40\u0e17\u0e28\u0e34\u0e19\u0e30\u0e40\u0e2d ',
  },
  zh: {
    language: '\u4e2d\u6587',
    colors: '\u89d2\u7f6e\u5f15\u5f97\u5230\u8005\u8275\u8d8a',
    switchToDark: '\u8bd5\u7acb\u97d2\u6a11%E3%80%81\u5f8c%E9%83%A8%E9%9D%A2%E9%9D%A2%E5%88%87%E6%8D%A2',
    switchToLight: '\u5f8c%E9%83%A8%E9%9D%A2%E9%9D%A2%E5%88%87%E6%8D%A2%E3%80%81%E9%83%8D%E5%8A%A8%E5%8C%85%E5%BC%80%E5%BC%80',
    navHome: '\u57fa%E7%AB%99',
    navAssignment: '\u901d%E9%9B%BB',
    navCapture: '\u5c17%E5%8F%96',
    navReview: '\u786e%E8%AE%A4',
    langChanged: '\u88c5%E8%AA%9E%E5%B8%B8%E7%94%A8%E8%AF%8D\u5feb\u8a00 ',
    themeChanged: '\u8bc4%E8%AF%95%E9%AA%8C%E8%83%BD%E5%BD%B1%E5%8A%9B\u91cc%E9%85%8D%E8%A8%88 ',
    darkEnabled: '\u97d2%E6%A0%BC%E5%9E%8B%E5%9C%A8%E6%88%98%E7%95%8C%E5%90%8C%E6%AD%A5 ',
    lightEnabled: '%E5%89%8D%E5%8F%B3\u5bc6%E5%9C%A8%E6%88%98%E5%9C%BA%E4%B8%80%E8%88%87%E5%BE%AE%E5%8A%A8%E5%8C%85%E5%BC%80%E5%BC%80%E8%A8%88 ',
  },
  vi: {
    language: 'Tiếng Việt',
    colors: 'Màu (đã được thiện quan sát)',
    switchToDark: 'Chuyển sang chế độ tối',
    switchToLight: 'Chuyển sang chế độ sáng',
    navHome: 'Trang chủ',
    navAssignment: 'Bài tập',
    navCapture: 'Capturing work',
    navReview: 'Xem lại',
    langChanged: 'Đã thay đổi ngôn ngữ thành ',
    themeChanged: 'Đã thay đổi chủ đề thành ',
    darkEnabled: 'Chế độ tối đã được kích hoạt',
    lightEnabled: 'Chế độ sáng đã được kích hoạt',
  },
  th: {
    language: 'ไทย',
    colors: 'สี (ออกแบบสำหรับผู้อ่อนสี)',
    switchToDark: 'เปลี่ยนไปเป็นโหมดดำ',
    switchToLight: 'เปลี่ยนไปเป็นโหมดสว่าง',
    navHome: 'หน้าแรก',
    navAssignment: 'งานบ้าน',
    navCapture: 'บันทึกการงาน',
    navReview: 'ตรวจสอบ',
    langChanged: 'เปลี่ยนภาษาเป็น ',
    themeChanged: 'เปลี่ยนธีมเป็น ',
    darkEnabled: 'โหมดดark ได้รับการเปิดใช้งาน',
    lightEnabled: 'โหมดlight ได้รับการเปิดใช้งาน',
  },
  id: {
    language: 'Indonesia',
    colors: 'Warna (teman warna warna)',
    switchToDark: 'Ubah ke mode gelap',
    switchToLight: 'Ubah ke mode terang',
    navHome: 'Beranda',
    navAssignment: 'Tugas',
    navCapture: 'Menangkap pekerjaan',
    navReview: 'Review',
    langChanged: 'Bahasa diganti menjadi ',
    themeChanged: 'Tema diubah menjadi ',
    darkEnabled: 'Mode gelap diaktifkan',
    lightEnabled: 'Mode terang diaktifkan',
  },
  km: {
    language: 'ភាសាស្ត្រកមែរ',
    colors: 'ក្រុមស្វាយបានជាស្ថិតិស្រួង។',
    switchToDark: 'ក៏បន្ថែមកំហាន់ក្រោម ',
    switchToLight: 'ក៏បន្ថែមកំហាន់ក្រោម ',
    navHome: 'ទូទៅស្ថាន័ន្ត ',
    navAssignment: 'ការកំពើទ័ត់ ',
    navCapture: 'អាចរៀនជារើសរៀន ',
    navReview: 'ការចែនជំនួស ',
    langChanged: 'ប្រៀបផ្លាស់ភាសាស្ត្រកមែរ ',
    themeChanged: 'កែងតំឡែប់ស្ថិតិស្រួង ',
    darkEnabled: 'កំហាន់កំហាន់ក្រោមការពីការពីះ ',
    lightEnabled: 'កំហាន់កំហាន់ក្រោមការពីការពីះ ',
  },
  id: {
    language: 'Indonesia',
    colors: 'Warna (teman warna warna)',
    switchToDark: 'Ubah ke mode gelap',
    switchToLight: 'Ubah ke mode terang',
    navHome: 'Beranda',
    navAssignment: 'Tugas',
    navCapture: 'Menangkap pekerjaan',
    navReview: 'Review',
    langChanged: 'Bahasa diganti menjadi ',
    themeChanged: 'Tema diubah menjadi ',
    darkEnabled: 'Mode gelap diaktifkan',
    lightEnabled: 'Mode terang diaktifkan',
  },
  ja: {
    language: '日本語',
    colors: '色覚に配慮した',
    switchToDark: 'ダークモードに切り替え',
    switchToLight: 'ライトモードに切り替え',
    navHome: 'ホーム',
    navAssignment: '課題',
    navCapture: '作品をキャプチャー',
    navReview: '確認と採点',
    langChanged: '言語を変更しました: ',
    themeChanged: 'カラーを変更しました: ',
    darkEnabled: 'ダークモードを有効にしました',
    lightEnabled: 'ライトモードを有効にしました',
  },
  lo: {
    language: 'ພາສາ',
    colors: 'ສີ (ເປັນມິດກັບຜູ້ຕາບອດສີ)',
    switchToDark: 'ປ່ຽນເປັນໂໝດມືດ',
    switchToLight: 'ປ່ຽນເປັນໂໝດສະຫວ່າງ',
    navHome: 'ບ່ອງຊີ',
    navAssignment: 'ວຽກບ້ານ',
    navCapture: 'ຖອນຮູບວຽກ',
    navReview: 'ກວດຄືນ',
    langChanged: 'ປ່ຽນພາສາເປັນ ',
    themeChanged: 'ປ່ຽນສີເປັນ ',
  },
};


module.exports = {
  LANGS: LANGS,
  THEMES: THEMES,
  I18N: I18N,
  wireUiShell: wireUiShell,
};
