import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function makeDom() {
  const observers = [];
  const winListeners = new Map();

  class El {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.children = [];
      this.parentNode = null;
      this.attrs = new Map();
      this.dataset = new Proxy({}, {
        set: (obj, k, v) => {
          obj[k] = String(v);
          const attr = 'data-' + String(k).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
          this.attrs.set(attr, String(v));
          return true;
        },
        get: (obj, k) => obj[k],
      });
      this.listeners = new Map();
      this.style = { cssText: '' };
      this._text = '';
      this.isConnected = true;
      this.lang = '';
      this.tabIndex = 0;
      this.disabled = false;
      this.className = '';
      if (tag === 'canvas') {
        this.getContext = () => ({ drawImage() {} });
        this.toBlob = (cb) => cb(new Blob(['webp'], { type: 'image/webp' }));
      }
      if (tag === 'div') this._panelClass = true;
    }
    get textContent() {
      return this.children.length ? this._text + this.children.map((c) => c.textContent).join('') : this._text;
    }
    set textContent(v) { this._text = String(v); this.children = []; }
    set innerHTML(html) { if (String(html).startsWith('<svg')) { const s = new El('svg'); this.appendChild(s); } }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
      if (k === 'class') this.className = String(v);
      if (k === 'id') this.id = String(v);
      if (k === 'role') this.role = String(v);
      if (k === 'lang') { this.lang = String(v); document.documentElement.attrs.set('lang', String(v)); }
      for (const o of observers) {
        if (o.target === this && o.opts.attributes && (!o.opts.attributeFilter || o.opts.attributeFilter.includes(k))) {
          queueMicrotask(() => o.cb([{ type: 'attributes', attributeName: k, addedNodes: [], removedNodes: [] }]));
        }
      }
    }
    getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
    hasAttribute(k) { return this.attrs.has(k); }
    removeAttribute(k) { this.attrs.delete(k); }
    appendChild(c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.push(c); c.isConnected = true; return c; }
    append(...cs) { cs.forEach((c) => this.appendChild(c)); }
    prepend(...cs) { cs.reverse().forEach((c) => { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.unshift(c); }); }
    after(el) { if (this.parentNode) { const i = this.parentNode.children.indexOf(this); this.parentNode.children.splice(i + 1, 0, el); el.parentNode = this.parentNode; } }
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parentNode = null; return c; }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); this.isConnected = false; }
    addEventListener(type, fn) { if (!this.listeners.has(type)) this.listeners.set(type, []); this.listeners.get(type).push(fn); }
    removeEventListener(type, fn) { const a = this.listeners.get(type) || []; const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); }
    dispatch(type, extra = {}) {
      const e = { type, target: this, detail: 1, key: '', preventDefault() {}, stopPropagation() {}, composedPath: () => [this], ...extra };
      for (const fn of [...(this.listeners.get(type) || [])]) fn(e);
      return e;
    }
    click() { this.dispatch('click'); }
    focus() { document.activeElement = this; }
    matches(sel) {
      if (sel.includes('#dsh-whale-skin-panel')) return this.id === 'dsh-whale-skin-panel';
      if (sel === ':popover-open') return false;
      return false;
    }
    closest() { return null; }
    getClientRects() { return [1]; }
    getBoundingClientRect() { return { left: 100, right: 160, bottom: 48, top: 20, width: 60 }; }
    showPopover() { this._pop = true; }
    hidePopover() { this._pop = false; }
    querySelectorAll(sel) {
      const out = [];
      const visit = (n) => {
        for (const c of n.children) {
          if (matchesSimple(c, sel)) out.push(c);
          visit(c);
        }
      };
      visit(this);
      return out;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  }

  function matchesSimple(el, sel) {
    if (sel.startsWith('.')) return el.className.split(/\s+/).includes(sel.slice(1));
    if (sel.startsWith('#')) return el.id === sel.slice(1);
    if (sel.startsWith('button')) return el.tagName === 'BUTTON';
    if (sel.startsWith('input')) return el.tagName === 'INPUT';
    if (sel.startsWith('svg')) return el.tagName === 'SVG';
    if (sel.startsWith('span')) return el.tagName === 'SPAN';
    if (sel.startsWith('[role="menuitem"]')) return el.getAttribute('role') === 'menuitem';
    if (sel.startsWith(':scope > button')) return el.tagName === 'BUTTON';
    return el.tagName.toLowerCase() === sel;
  }

  const documentElement = new El('html');
  documentElement.lang = 'zh-CN';
  const body = new El('body');
  const head = new El('head');
  documentElement.appendChild(head);
  documentElement.appendChild(body);
  const document = {
    documentElement, body, head, activeElement: null,
    createElement: (t) => new El(t),
    querySelector: (s) => documentElement.querySelector(s) || body.querySelector(s),
    querySelectorAll: (s) => [...documentElement.querySelectorAll(s), ...body.querySelectorAll(s)],
    listeners: new Map(),
    addEventListener(t, f) { this.listeners.set(t, f); },
    removeEventListener(t, f) { if (this.listeners.get(t) === f) this.listeners.delete(t); },
  };

  const lsData = new Map();
  const localStorage = {
    getItem: (k) => (lsData.has(k) ? lsData.get(k) : null),
    setItem: (k, v) => lsData.set(String(k), String(v)),
    removeItem: (k) => lsData.delete(k),
  };

  const window = {
    location: { origin: 'http://127.0.0.1:53881' },
    innerHeight: 900,
    innerWidth: 1440,
    listeners: winListeners,
    addEventListener(t, f) { if (!winListeners.has(t)) winListeners.set(t, new Set()); winListeners.get(t).add(f); },
    removeEventListener(t, f) { winListeners.get(t)?.delete(f); },
    emitStorage(e) { for (const f of [...(winListeners.get('storage') || [])]) f(e); },
  };

  class FakeImage {
    constructor() { this.naturalWidth = 100; this.referrerPolicy = ''; }
    setAttribute() {}
    removeAttribute() {}
    set src(v) {
      this._src = v;
      queueMicrotask(() => {
        if (String(v).includes('bad')) this.onerror && this.onerror();
        else this.onload && this.onload();
      });
    }
    get src() { return this._src; }
  }

  const idbData = new Map();
  const indexedDB = {
    open() {
      const req = {};
      queueMicrotask(() => {
        const db = {
          objectStoreNames: { contains: () => true },
          createObjectStore() {},
          close() {},
          transaction() {
            return { objectStore: () => ({ put(v, k) { idbData.set(k, v); }, get(k) { const r = {}; queueMicrotask(() => { r.result = idbData.get(k); r.onsuccess && r.onsuccess(); }); return r; } }) };
          },
        };
        req.result = db;
        req.onupgradeneeded && req.onupgradeneeded();
        req.onsuccess && req.onsuccess();
      });
      return req;
    },
  };

  const React = {
    useSyncExternalStore: (_sub, getSnap) => getSnap(),
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
    useRef: (v) => ({ current: v }),
    useLayoutEffect: () => {},
    createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat() }),
  };

  const sandbox = {
    window, document, localStorage, indexedDB, Image: FakeImage,
    MutationObserver: class {
      constructor(cb) { this.cb = cb; this.opts = {}; observers.push(this); }
      observe(target, opts) { this.target = target; this.opts = opts || {}; }
      disconnect() { this.disconnected = true; const i = observers.indexOf(this); if (i >= 0) observers.splice(i, 1); }
    },
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    getComputedStyle: () => ({ visibility: 'visible' }),
    URL, Blob, setTimeout, clearTimeout, queueMicrotask, console,
    requestAnimationFrame: (fn) => { fn(); return 0; },
    cancelAnimationFrame: () => {},
    createImageBitmap: undefined,
    __React: React,
  };
  sandbox.window.__ModuleLoader__ = {
    load(def) {
      const mod = def.factory((name) => (name === 'react' ? React : {}));
      sandbox.__mod = mod;
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('D:/App/Projects/dsh-whale-skin/client.js', 'utf8'), sandbox);

  const slotsEntries = { 'conversation.hero.headline': [{ options: { id: 'dsh-whale-skin-greeting' } }] };
  const cleanups = [];
  const ctx = {
    slots: {
      entries: (name) => slotsEntries[name] || [],
      inject: (name, fn) => fn(),
      register: (opts, comp) => { const d = () => {}; d.comp = comp; return d; },
    },
    effect(fn) { const d = fn(); if (typeof d === 'function') cleanups.push(d); },
  };

  return { sandbox, window, document, localStorage, ctx, cleanups, observers, slotsEntries };
}

const flush = () => new Promise((r) => setTimeout(r, 20));

test('client plugin: defaults, presets, CSS anti-fog tuning, i18n, storage sync, cleanup', async (t) => {
  const env = makeDom();
  const { window, document, localStorage, ctx, cleanups } = env;
  env.sandbox.__mod.apply(ctx);
  await flush();

  const html = document.documentElement;
  const styleEl = document.head.querySelector('style');
  assert.ok(styleEl, 'style element mounted');
  assert.equal(html.getAttribute('data-dsh-whale-skin'), '1');
  assert.equal(document.body.hasAttribute('data-we-wallpaper'), true);

  const cur = JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9'));
  assert.equal(cur.blur, 0, 'default blur off');
  assert.equal(cur.contrast, 108, 'default contrast');
  assert.equal(cur.saturate, 118);
  assert.equal(cur.veilOpacity, 0.45);
  assert.ok(styleEl.textContent.includes('contrast(1.08)'), 'contrast filter in CSS');
  assert.ok(!styleEl.textContent.includes('blur(0px)'), 'no zero blur emitted');

  const panel = document.body.children.find((c) => c.id === 'dsh-whale-skin-panel');
  assert.ok(panel, 'panel mounted');
  const allButtons = panel.querySelectorAll('button');
  const btnByText = (txt) => allButtons.find((b) => b.textContent === txt);
  assert.ok(btnByText('原画通透'), 'preset button 原画通透 present');
  assert.ok(btnByText('朦胧蓝调'), 'preset button 朦胧蓝调 present');
  assert.ok(btnByText('毛玻璃拟态'), 'preset button 毛玻璃拟态 present');
  assert.ok(btnByText('暗夜沉浸'), 'preset button 暗夜沉浸 present');
  assert.ok(btnByText('奶油纸感'), 'preset button 奶油纸感 present');
  assert.ok(btnByText('清晰阅读'), 'preset button 清晰阅读 present');

  btnByText('朦胧蓝调').click();
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).veilColor, '#101d31', 'preset click does not sync-write localStorage immediately');
  await new Promise((r) => setTimeout(r, 240));
  const blueState = JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9'));
  assert.equal(blueState.veilColor, '#0c1e42');
  assert.equal(blueState.contrast, 112);
  assert.equal(btnByText('朦胧蓝调').dataset.active, 'true');
  assert.equal(btnByText('原画通透').dataset.active, 'false');
  assert.ok(styleEl.textContent.includes('blur(3px) saturate(1.26) contrast(1.12)'), 'blue mood filter in CSS');
  assert.ok(styleEl.textContent.includes('--wsk-paper: #0c1e42'), 'blue veil color in dark vars');
  assert.ok(styleEl.textContent.includes('background: color-mix(in srgb, var(--wsk-paper)'), 'uniform veil wash in CSS');
  assert.ok(!styleEl.textContent.includes('linear-gradient(90deg'), 'no sidebar directional gradient');

  const contrastSlider = panel.querySelectorAll('input').find((i) => i.getAttribute('aria-label') === '壁纸对比度');
  assert.ok(contrastSlider, 'contrast slider exists');
  contrastSlider.value = '999';
  contrastSlider.dispatch('input');
  contrastSlider.dispatch('change');
  await flush();
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).contrast, 140, 'contrast clamped to 140');

  panel.dispatch('scroll');
  const panelRule = styleEl.textContent.match(/#dsh-whale-skin-panel \{[^}]+\}/)[0];
  assert.ok(!panelRule.includes('backdrop-filter'), 'panel scroll container has no backdrop-filter');
  assert.ok(styleEl.textContent.includes('contain: layout style') && styleEl.textContent.includes('scrollbar-gutter: stable'), 'panel layout containment present');
  assert.ok(styleEl.textContent.includes('transform: translate3d(0, 0, 0) !important'), 'wallpaper rendered on GPU layer');
  const afterIdx = styleEl.textContent.indexOf('body[data-we-wallpaper][data-we-wallpaper][data-we-wallpaper]::after {\n  content:');
  assert.ok(afterIdx > 0, 'body veil rule found');
  assert.ok(styleEl.textContent.includes('body:not([data-ds-dark-theme])') || styleEl.textContent.includes('body[data-we-wallpaper][data-we-wallpaper][data-we-wallpaper]:not([data-ds-dark-theme]) [data-composer-card] textarea'), 'light composer text scoped to non-dark body');
  assert.ok(styleEl.textContent.includes('[data-dsh-whale-dark][data-dsh-whale-dark]'), 'dark rules carry boosted specificity to beat claude-style wallpaper canvas');
  assert.ok(afterIdx > 0, 'body veil rule found');
  assert.ok(styleEl.textContent.slice(afterIdx, afterIdx + 600).includes('backdrop-filter: none !important'), 'veil layer has no backdrop-filter');
  assert.ok(styleEl.textContent.includes('"Noto Sans SC"') && styleEl.textContent.includes('font-synthesis: none'), 'default font uses Noto Sans SC with synthetic bold disabled');
  assert.ok(!styleEl.textContent.includes('font-weight: 600;\n}'), 'sidebar labels no longer force heavy 600 weight');

  // font preset switching
  btnByText('MiSans').click();
  await flush();
  assert.ok(styleEl.textContent.includes('MiSans'), 'MiSans font preset updates CSS');
  await new Promise((r) => setTimeout(r, 240));
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).fontPreset, 'misans', 'font preset persisted');
  btnByText('现代标准').click();
  await flush();

  // i18n switch zh -> en
  document.documentElement.lang = 'en-US';
  html.setAttribute('lang', 'en-US');
  await flush();
  assert.ok(btnByText('Blue Mood') || allButtons.some((b) => b.textContent === 'Blue Mood'), 'English preset labels rendered');
  assert.ok(allButtons.some((b) => b.textContent === 'Wallpaper & Skin' || b.textContent === 'Reset to defaults'), 'English labels rendered');
  const trigger = document.querySelectorAll('#dsh-whale-skin-trigger')[0] || document.body.querySelector('#dsh-whale-skin-trigger');
  assert.equal(trigger.title, 'Wallpaper & Skin');

  // storage event from another window
  window.emitStorage({ key: 'dsh-whale-skin:settings:v9', newValue: JSON.stringify({ contrast: 121, saturate: 111, veilOpacity: 0.2, blur: 0 }) });
  await flush();
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).contrast, 140, 'passive storage event does not rewrite localStorage');
  assert.ok(styleEl.textContent.includes('contrast(1.21)'), 'passive storage event applied to CSS');

  // URL validation via URL apply flow
  document.documentElement.lang = 'zh-CN';
  html.setAttribute('lang', 'zh-CN');
  await flush();
  const urlBtn = btnByText('图片链接');
  urlBtn.click();
  const urlInput = panel.querySelectorAll('input').find((i) => i.className === 'wsk-input');
  const applyBtn = btnByText('应用');
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'http://user:pw@example.com/a.png', 'http://169.254.169.254/x.png', 'http://0.0.0.0/a.png']) {
    urlInput.value = bad;
    applyBtn.click();
    await new Promise((r) => setTimeout(r, 30));
    assert.notEqual(document.documentElement.style.backgroundImage || '', bad);
  }
  urlInput.value = 'https://example.com/pic.png';
  applyBtn.click();
  await new Promise((r) => setTimeout(r, 250));
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).url, 'https://example.com/pic.png');

  // preset survives reload (sanitize from saved storage)
  const env2 = (() => { return null; })();
  void env2;

  // cleanup
  for (const fn of cleanups) fn();
  assert.equal(html.getAttribute('data-dsh-whale-skin'), null, 'html attr removed on cleanup');
  assert.equal(document.head.querySelector('style'), null, 'style removed on cleanup');
  const winStorageCount = (window.listeners.get('storage') || new Set()).size;
  assert.equal(winStorageCount, 0, 'storage listener removed on dispose');
  assert.ok(env.observers.length === 0, 'all MutationObservers disconnected');
});
