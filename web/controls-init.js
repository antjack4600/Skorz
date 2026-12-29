/**
 * Pre-paint theme, mode, and language initializer for Skorz.
 * Implements shared Three-Controls persistence keys (PASMS / Class Glasses ecosystem)
 * as an external script so strict CSP (script-src 'self') stays intact without inline JS.
 * Adds click handlers for control dock interactivity.
 */
(function () {
  var THEMES = ['blue', 'purple', 'navy', 'green', 'orange', 'pink', 'teal', 'red', 'gold'];
  var LANGS = ['en', 'my', 'zh', 'vi', 'th', 'km', 'id', 'ja', 'lo'];

  try {
    // Initialize from saved preferences or defaults
    var theme = localStorage.getItem('class-glasses-theme');
    var mode = localStorage.getItem('class-glasses-mode');
    var legacyColor = localStorage.getItem('skorz_color_mode');
    var lang = localStorage.getItem('class-glasses-lang');

    // Default to dark mode on first launch if no preference saved
    var resolvedMode = mode === 'dark' || mode === 'light'
      ? mode
      : (legacyColor === 'on' ? 'dark' : 'dark');

    var resolvedTheme = THEMES.indexOf(theme) > -1 ? theme : 'purple';
    var resolvedLang = LANGS.indexOf(lang) > -1 ? lang : 'en';

    // Apply to root element
    var root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-mode', resolvedMode);
    root.style.colorScheme = resolvedMode;
    root.lang = resolvedLang;

    // === Color theme button interactivity ===
    // Apply saved theme to HTML data attribute on load
    function applyColorTheme(themeId, mode) {
      root.setAttribute('data-theme', themeId);
      // Update localStorage preference
      localStorage.setItem('class-glasses-theme', themeId);
      // Update current mode display
      var modeAttr = root.getAttribute('data-mode');
      if (!modeAttr) root.setAttribute('data-mode', mode || 'dark');
    }

    // Initialize color swatches with active state
    var colorSwatches = document.querySelectorAll('.color-swatch');
    colorSwatches.forEach(function(swatch) {
      var themeId = swatch.getAttribute('data-theme-set');
      if (themeId) {
        // Set first swatch as active if none is saved
        if (!localStorage.getItem('class-glasses-theme')) {
          swatch.classList.add('active');
          applyColorTheme(themeId, resolvedMode);
          localStorage.setItem('class-glasses-theme', themeId);
        } else if (localStorage.getItem('class-glasses-theme') === themeId) {
          swatch.classList.add('active');
        }
        // Add click handler
        swatch.addEventListener('click', function() {
          // Remove active from all swatches
          colorSwatches.forEach(function(s) { s.classList.remove('active'); });
          // Add active to clicked swatch
          swatch.classList.add('active');
          // Apply the new theme
          applyColorTheme(themeId, resolvedMode);
        });
      }
    });

    // === Language button interactivity ===
    // Initialize language buttons
    var langBtns = document.querySelectorAll('.lang-btn');
    langBtns.forEach(function(btn) {
      var langCode = btn.getAttribute('data-lang-set');
      if (langCode) {
        // Set first language as active if none is saved
        if (!localStorage.getItem('class-glasses-lang')) {
          btn.classList.add('active');
          root.lang = resolvedLang;
          localStorage.setItem('class-glasses-lang', langCode);
        } else if (localStorage.getItem('class-glasses-lang') === langCode) {
          btn.classList.add('active');
          root.lang = resolvedLang;
        }
        // Add click handler
        btn.addEventListener('click', function() {
          // Remove active from all language buttons
          langBtns.forEach(function(b) { b.classList.remove('active'); });
          // Add active to clicked button
          btn.classList.add('active');
          // Update language
          root.lang = langCode;
          // Save preference
          localStorage.setItem('class-glasses-lang', langCode);
        });
      }
    });

    // === Dark mode toggle ===
    // Mode toggle button handling
    var modeToggle = document.getElementById('modeToggle');
    if (modeToggle) {
      // Set initial pressed state based on saved mode
      if (resolvedMode === 'dark') {
        modeToggle.setAttribute('aria-pressed', 'true');
      }

      modeToggle.addEventListener('click', function() {
        var currentMode = root.getAttribute('data-mode');
        var newMode = currentMode === 'dark' ? 'light' : 'dark';

        root.setAttribute('data-mode', newMode);
        root.style.colorScheme = newMode;
        localStorage.setItem('class-glasses-mode', newMode);

        // Update toggle state
        modeToggle.setAttribute('aria-pressed', newMode === 'dark');
      });
    }

  } catch (e) {
    // Fallback gracefully if storage is restricted or DOM not ready
    // Ensure minimum defaults
    try {
      var root = document.documentElement;
      root.setAttribute('data-theme', 'purple');
      root.setAttribute('data-mode', 'dark');
      root.style.colorScheme = 'dark';
      root.lang = 'en';
    } catch (e2) {
      // If even document.documentElement is not available, do nothing
    }
  }
})();