/**
 * Shared UI shell behavior (language/color toggles).
 * Kept separate so pages can use a strict CSP without inline scripts.
 */
function wireUiShell() {
  const langBtn = document.querySelector('.lang-btn');
  const colorBtn = document.querySelector('.color-btn');

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const html = document.documentElement;
      const currentLang = html.getAttribute('lang') || 'en';
      const newLang = currentLang === 'en' ? 'my' : 'en';
      html.setAttribute('lang', newLang);
      langBtn.setAttribute('aria-label', newLang === 'en' ? 'Change to Burmese' : 'Change to English');
      if (typeof window.showMessage === 'function') {
        window.showMessage(`Language changed to ${newLang.toUpperCase()}`);
      }
    });
  }

  if (colorBtn) {
    // Restore persisted preference (local-only).
    try {
      const saved = localStorage.getItem('skorz_color_mode');
      if (saved === 'on') {
        document.body.classList.add('color-mode');
        colorBtn.setAttribute('aria-pressed', 'true');
      }
    } catch { /* ignore */ }

    colorBtn.addEventListener('click', () => {
      const on = document.body.classList.toggle('color-mode');
      colorBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      try { localStorage.setItem('skorz_color_mode', on ? 'on' : 'off'); } catch { /* ignore */ }
      if (typeof window.showMessage === 'function') {
        window.showMessage('Color mode ' + (on ? 'enabled' : 'disabled'));
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', wireUiShell);
} else {
  wireUiShell();
}
