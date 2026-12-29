/**
 * Pre-paint theme, mode, and language initializer for Skorz.
 * Implements shared Three-Controls persistence keys (PASMS / Class Glasses ecosystem)
 * as an external script so strict CSP (script-src 'self') stays intact without inline JS.
 */
(function () {
  var THEMES = ['blue', 'purple', 'navy', 'green', 'orange', 'pink', 'teal', 'red', 'gold'];
  var LANGS = ['en', 'my', 'zh', 'vi', 'th', 'km', 'id', 'ja', 'lo'];
  try {
    var theme = localStorage.getItem('class-glasses-theme');
    var mode = localStorage.getItem('class-glasses-mode');
    var legacyColor = localStorage.getItem('skorz_color_mode');
    var lang = localStorage.getItem('class-glasses-lang');

    var resolvedTheme = THEMES.indexOf(theme) > -1 ? theme : 'purple';
    var resolvedMode = mode === 'dark' || mode === 'light'
      ? mode
      : (legacyColor === 'on' ? 'dark' : 'dark');
    var resolvedLang = LANGS.indexOf(lang) > -1 ? lang : 'en';

    var root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-mode', resolvedMode);
    root.lang = resolvedLang;
    root.style.colorScheme = resolvedMode;
  } catch (e) {
    // Fallback gracefully if storage is restricted
  }
})();
