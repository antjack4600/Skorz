import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_DIR = join(__dirname, '..', 'web');
// ui-shell.js is a classic browser script; load it in a CommonJS-like sandbox
// so Node's "type": "module" package setting does not turn require() into an ESM import.
const shellModule = { exports: {} };
const sandboxGlobal = {};
runInNewContext(readFileSync(join(WEB_DIR, 'ui-shell.js'), 'utf8'), {
  module: shellModule,
  exports: shellModule.exports,
  globalThis: sandboxGlobal,
  console,
});
const { LANGS, THEMES, I18N, wireUiShell } = shellModule.exports;

function createMockDoc(initialStorage = {}) {
  const store = { ...initialStorage };
  const bodyClasses = new Set();

  function makeEl(tag) {
    const attrs = {};
    const children = [];
    const listeners = {};
    const styleProps = {};
    const el = {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      type: '',
      title: '',
      tabIndex: 0,
      dataset: {},
      style: {
        setProperty(k, v) { styleProps[k] = v; },
        getPropertyValue(k) { return styleProps[k] || ''; },
      },
      children,
      appendChild(c) { children.push(c); c.parentNode = el; return c; },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
      addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
      dispatchEvent(ev) {
        (listeners[ev.type] || []).forEach((fn) => fn(ev));
      },
      click() {
        el.dispatchEvent({ type: 'click', target: el, preventDefault() {} });
      },
      focus() { doc.activeElement = el; },
      blur() { if (doc.activeElement === el) doc.activeElement = null; },
      contains(target) {
        if (target === el) return true;
        return children.some((c) => c.contains(target));
      },
      querySelector(sel) {
        return el.querySelectorAll(sel)[0] || null;
      },
      querySelectorAll(sel) {
        const out = [];
        const walk = (node) => {
          for (const ch of node.children) {
            if (sel.startsWith('.') && ch.className.split(/\s+/).includes(sel.slice(1))) out.push(ch);
            walk(ch);
          }
        };
        walk(el);
        return out;
      },
      _text: '',
      get textContent() { return this._text; },
      set textContent(v) {
        this._text = String(v);
        if (v === '') children.length = 0;
      },
    };
    return el;
  }

  const container = makeEl('div');
  container.className = 'lang-color-btns';
  const rootAttrs = {};
  const doc = {
    activeElement: null,
    documentElement: {
      lang: 'en',
      style: {},
      setAttribute(k, v) { rootAttrs[k] = String(v); },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(rootAttrs, k) ? rootAttrs[k] : null; },
    },
    body: {
      classList: {
        toggle(cls, force) {
          if (force === undefined) {
            if (bodyClasses.has(cls)) bodyClasses.delete(cls);
            else bodyClasses.add(cls);
          } else if (force) bodyClasses.add(cls);
          else bodyClasses.delete(cls);
          return bodyClasses.has(cls);
        },
        contains(cls) { return bodyClasses.has(cls); },
      },
    },
    defaultView: {
      localStorage: {
        getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
        setItem(k, v) { store[k] = String(v); },
      },
    },
    createElement: makeEl,
    getElementById(id) {
      const stack = [container];
      while (stack.length) {
        const cur = stack.shift();
        if (cur.id === id) return cur;
        stack.push(...cur.children);
      }
      return null;
    },
    querySelector(sel) {
      if (sel === '.lang-color-btns') return container;
      return null;
    },
    querySelectorAll() { return []; },
    addEventListener() {},
    _container: container,
    _store: store,
  };
  return doc;
}

test('Three Controls exports 9 languages, 9 color-blind friendly themes, and complete i18n', () => {
  assert.equal(LANGS.length, 9);
  assert.equal(THEMES.length, 9);
  assert.deepEqual(Array.from(LANGS, (l) => l.id), ['en', 'my', 'zh', 'vi', 'th', 'km', 'id', 'ja', 'lo']);
  assert.deepEqual(Array.from(THEMES, (t) => t.id), ['blue', 'purple', 'navy', 'green', 'orange', 'pink', 'teal', 'red', 'gold']);
  for (const l of LANGS) {
    assert.ok(I18N[l.id], `Missing I18N entry for ${l.id}`);
    assert.ok(I18N[l.id].language && I18N[l.id].colors);
  }
});

test('wireUiShell builds horizontal rows, updates attributes/storage, and supports arrow keys', () => {
  const doc = createMockDoc();
  const api = wireUiShell(doc);
  assert.ok(api);

  const langBtns = doc._container.querySelectorAll('.lang-option');
  const swatches = doc._container.querySelectorAll('.swatch');
  const modeBtn = doc.getElementById('modeToggle');

  assert.equal(langBtns.length, 9);
  assert.equal(swatches.length, 9);
  assert.ok(modeBtn);
  assert.equal(doc.documentElement.getAttribute('data-theme'), 'purple');
  assert.equal(doc.documentElement.getAttribute('data-mode'), 'light');

  // Switch language to Japanese
  langBtns[7].click();
  assert.equal(doc.documentElement.lang, 'ja');
  assert.equal(doc._store['class-glasses-lang'], 'ja');
  assert.equal(langBtns[7].getAttribute('aria-checked'), 'true');
  assert.equal(langBtns[0].getAttribute('aria-checked'), 'false');

  // Switch theme to Gold via click, then arrow-right wraps to Blue
  swatches[8].click();
  assert.equal(doc.documentElement.getAttribute('data-theme'), 'gold');
  assert.equal(doc._store['class-glasses-theme'], 'gold');
  assert.equal(swatches[8].getAttribute('aria-checked'), 'true');

  swatches[8].focus();
  doc.getElementById('swatchList').dispatchEvent({
    type: 'keydown',
    key: 'ArrowRight',
    preventDefault() {},
  });
  assert.equal(doc.documentElement.getAttribute('data-theme'), 'blue');

  // Toggle dark mode via pill button and keyboard End/Home
  modeBtn.click();
  assert.equal(doc.documentElement.getAttribute('data-mode'), 'dark');
  assert.equal(doc._store['class-glasses-mode'], 'dark');
  assert.equal(doc._store.skorz_color_mode, 'on');
  assert.equal(doc.body.classList.contains('color-mode'), true);
  assert.equal(modeBtn.textContent, '\u2600');

  modeBtn.dispatchEvent({ type: 'keydown', key: 'Home', preventDefault() {} });
  assert.equal(doc.documentElement.getAttribute('data-mode'), 'light');
  assert.equal(doc.body.classList.contains('color-mode'), false);
  assert.equal(modeBtn.textContent, '\u263E');
});

test('all 6 Skorz web pages wire controls-init.js + ui-shell.js with strict CSP (no inline scripts)', () => {
  const pages = ['index.html', 'assignment-form.html', 'capture.html', 'review.html', 'privacy.html', 'terms.html'];
  for (const page of pages) {
    const html = readFileSync(join(WEB_DIR, page), 'utf8');
    assert.ok(html.includes('<meta name="color-scheme" content="light dark">'), `${page} missing color-scheme meta`);
    assert.ok(html.includes('<script src="controls-init.js"></script>'), `${page} missing controls-init.js`);
    assert.ok(html.includes('<script src="ui-shell.js" defer></script>'), `${page} missing ui-shell.js`);
    assert.ok(html.includes('class="lang-color-btns"'), `${page} missing .lang-color-btns`);
    assert.equal(/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), false, `${page} must not have inline script tags`);
    assert.equal(/\bonclick=/i.test(html), false, `${page} must not have inline onclick handlers`);
  }
});
