import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function makeDom(initialStorage) {
  const observers = [];
  const winListeners = new Map();

  class El {
    constructor(tag) {
      this.nodeType = 1;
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
      this.style = {
        cssText: '',
        setProperty: (k, v) => { this.style[k] = String(v); },
        removeProperty: (k) => { delete this.style[k]; },
      };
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
    toggleAttribute(k, force) { if (force) this.setAttribute(k, ''); else this.removeAttribute(k); }
    get firstElementChild() { return this.children[0] || null; }
    contains(node) { return node === this || this.children.some(c => c.contains(node)); }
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
      if (sel === '[data-global-panel]') return this.hasAttribute('data-global-panel');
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
    if (sel === '[data-global-panel]') return el.matches(sel);
    if (sel.startsWith('.')) return el.className.split(/\s+/).includes(sel.slice(1));
    if (sel.startsWith('#')) return el.id === sel.slice(1);
    if (sel.startsWith('button')) return el.tagName === 'BUTTON';
    if (sel.startsWith('input')) return el.tagName === 'INPUT';
    if (sel.startsWith('svg')) return el.tagName === 'SVG';
    if (sel.startsWith('span')) return el.tagName === 'SPAN';
    if (sel.startsWith('[role="')) return el.getAttribute('role') === sel.slice(7, -2);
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

  const lsData = new Map(Object.entries(initialStorage || {}));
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
            const tx = { objectStore: () => ({
              put(v, k) { idbData.set(k, v); queueMicrotask(() => tx.oncomplete?.()); },
              get(k) {
                const r = {};
                queueMicrotask(() => { r.result = idbData.get(k); r.onsuccess?.(); });
                return r;
              },
            }) };
            return tx;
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
    requestAnimationFrame: (fn) => setTimeout(() => fn(), 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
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
  vm.runInContext(fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8'), sandbox);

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

  return { sandbox, window, document, localStorage, ctx, cleanups, observers, slotsEntries, idbData };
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
  assert.equal(cur.__tuned, 3, 'fresh defaults carry the tuning marker so reloads keep user tweaks');
  assert.equal(html.style['--wsk-wall-contrast'], '1.08', 'default contrast applied via CSS variable');
  assert.equal(html.style['--wsk-wall-blur'], '0px', 'default blur applied via CSS variable');
  assert.ok(!styleEl.textContent.includes('blur(0px)'), 'no zero blur literal emitted');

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
  assert.equal(html.style['--wsk-wall-blur'], '3px', 'blue mood blur CSS variable');
  assert.equal(html.style['--wsk-wall-saturate'], '1.26', 'blue mood saturate CSS variable');
  assert.equal(html.style['--wsk-wall-contrast'], '1.12', 'blue mood contrast CSS variable');
  assert.equal(html.style['--wsk-paper'], '#0c1e42', 'blue veil color applied via CSS variable');
  assert.ok(styleEl.textContent.includes('background: color-mix(in srgb, var(--wsk-light-veil)'), 'uniform veil wash in CSS');
  assert.ok(!styleEl.textContent.includes('linear-gradient(90deg'), 'no sidebar directional gradient');

  const contrastSlider = panel.querySelectorAll('input').find((i) => i.getAttribute('aria-label') === '壁纸对比度');
  assert.ok(contrastSlider, 'contrast slider exists');
  const cssBeforeSlider = styleEl.textContent;
  contrastSlider.value = '999';
  contrastSlider.dispatch('input');
  contrastSlider.dispatch('change');
  await flush();
  assert.equal(styleEl.textContent, cssBeforeSlider, 'slider drag updates CSS variables without rebuilding stylesheet');
  assert.equal(html.style['--wsk-wall-contrast'], '1.4', 'slider drag updates CSS variable on the next frame');
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).contrast, 140, 'contrast clamped to 140');

  const origSetProp = html.style.setProperty;
  const origLsSet = localStorage.setItem;
  const writes = [];
  let lsWrites = 0;
  html.style.setProperty = (k, v) => { writes.push([k, String(v)]); origSetProp(k, v); };
  localStorage.setItem = (k, v) => { lsWrites++; origLsSet(k, v); };
  for (let i = 0; i < 50; i++) {
    contrastSlider.value = String(i === 49 ? 132 : 90 + (i % 40));
    contrastSlider.dispatch('input');
  }
  assert.equal(writes.length, 0, 'slider input burst is deferred to the next animation frame');
  assert.equal(lsWrites, 0, 'slider input burst does not synchronously write localStorage');
  await flush();
  html.style.setProperty = origSetProp;
  localStorage.setItem = origLsSet;
  assert.deepEqual(writes, [['--wsk-wall-contrast', '1.32']], '50 input events coalesce into one write of only the affected variable');
  assert.equal(lsWrites, 0, 'slider input burst does not write localStorage before debounce');
  assert.equal(html.style['--wsk-wall-contrast'], '1.32');
  contrastSlider.dispatch('change');
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).contrast, 132, 'change flushes live value to localStorage');

  let sameValueWrites = 0;
  html.style.setProperty = (k, v) => { sameValueWrites++; origSetProp(k, v); };
  contrastSlider.value = '132';
  contrastSlider.dispatch('input');
  await flush();
  html.style.setProperty = origSetProp;
  assert.equal(sameValueWrites, 0, 'unchanged live value does not rewrite the CSS variable');

  const tabs = panel.querySelectorAll('[role="tab"]');
  assert.equal(tabs.length, 3, 'three category tabs rendered');
  assert.ok(tabs.some((b) => b.textContent === '质感'), 'surfaces tab exists');
  assert.ok(tabs.every((b) => b.textContent.length <= 2), 'tab labels short enough to never wrap');

  const cssBeforeColor = styleEl.textContent;
  const composerColorInput = panel.querySelectorAll('input').find((i) => i.type === 'color' && i.getAttribute('aria-label') === '输入框底色');
  assert.ok(composerColorInput, 'composer color swatch exists');
  composerColorInput.value = '#112233';
  composerColorInput.dispatch('input');
  composerColorInput.dispatch('change');
  await flush();
  assert.equal(html.style['--wsk-composer-color'], '#112233', 'color swatch updates CSS variable live');
  assert.equal(styleEl.textContent, cssBeforeColor, 'color swatch drag does not rebuild stylesheet');
  tabs[1].click();
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true', 'tab click switches active tab');
  tabs[0].click();
  assert.equal(tabs[0].getAttribute('aria-selected'), 'true', 'switch back to wallpaper tab');

  panel.dispatch('scroll');
  const panelRule = styleEl.textContent.match(/#dsh-whale-skin-panel \{[^}]+\}/)[0];
  assert.ok(!panelRule.includes('backdrop-filter'), 'panel scroll container has no backdrop-filter');
  assert.ok(styleEl.textContent.includes('contain: layout style') && styleEl.textContent.includes('scrollbar-gutter: stable'), 'panel layout containment present');
  assert.ok(styleEl.textContent.includes('transform: translate3d(0, 0, 0) !important'), 'wallpaper rendered on GPU layer');
  const afterIdx = styleEl.textContent.indexOf('[data-we-wallpaper]::after {\n  content:');
  assert.ok(afterIdx > 0, 'wallpaper veil is shared across pages');
  assert.ok(styleEl.textContent.includes('[data-dsh-whale-dark][data-dsh-whale-dark]'), 'dark rules keep priority over companion themes');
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
  assert.equal(JSON.parse(localStorage.getItem('dsh-whale-skin:settings:v9')).contrast, 132, 'passive storage event does not rewrite localStorage');
  assert.equal(html.style['--wsk-wall-contrast'], '1.21', 'passive storage event applied via CSS variable');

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

  // user tweaks survive reload (fresh defaults must not trigger the __tuned reset)
  const envA = makeDom();
  envA.sandbox.__mod.apply(envA.ctx);
  await flush();
  const savedA = JSON.parse(envA.localStorage.getItem('dsh-whale-skin:settings:v9'));
  assert.equal(savedA.__tuned, 3, 'default state persisted with tuning marker');
  const alphaSlider = envA.document.body.children
    .find((c) => c.id === 'dsh-whale-skin-panel')
    .querySelectorAll('input')
    .find((i) => i.getAttribute('aria-label') === '输入框底色浓度');
  assert.ok(alphaSlider, 'composer opacity slider exists');
  alphaSlider.value = '0.41';
  alphaSlider.dispatch('input');
  alphaSlider.dispatch('change');
  await flush();
  const savedB = envA.localStorage.getItem('dsh-whale-skin:settings:v9');
  for (const fn of envA.cleanups) fn();
  const envB = makeDom({ 'dsh-whale-skin:settings:v9': savedB });
  envB.sandbox.__mod.apply(envB.ctx);
  await flush();
  assert.equal(envB.document.documentElement.style['--wsk-composer-alpha'], '41%', 'reloaded composer opacity survives');
  for (const fn of envB.cleanups) fn();

  // cleanup
  for (const fn of cleanups) fn();
  assert.equal(html.getAttribute('data-dsh-whale-skin'), null, 'html attr removed on cleanup');
  assert.equal(document.head.querySelector('style'), null, 'style removed on cleanup');
  const winStorageCount = (window.listeners.get('storage') || new Set()).size;
  assert.equal(winStorageCount, 0, 'storage listener removed on dispose');
  assert.ok(env.observers.length === 0, 'all MutationObservers disconnected');
});

const key = 'dsh-whale-skin:settings:v9';
function mounted(t) {
  const env = makeDom();
  env.sandbox.__mod.apply(env.ctx);
  t.after(() => env.cleanups.forEach(fn => fn()));
  env.sync = patch => env.window.emitStorage({ key, newValue: JSON.stringify(patch) });
  env.css = () => env.document.head.querySelector('style').textContent;
  env.panel = env.document.body.children.find(c => c.id === 'dsh-whale-skin-panel');
  return env;
}

test('another window can switch wallpaper URLs without stale loads or passive writes', async t => {
  const env = mounted(t);
  const loads = [];
  env.sandbox.Image = class {
    naturalWidth = 100;
    set src(url) { loads.push(this); }
    removeAttribute() {}
  };
  const a = 'https://example.org/a.png', b = 'https://example.org/b.png';
  env.sync({ source: 'url', url: a });
  env.sync({ source: 'url', url: b });
  assert.equal(loads.length, 2);
  loads[1].onload();
  loads[0].onload?.();
  await flush();
  assert.ok(env.css().includes(b));
  assert.ok(!env.css().includes('[data-plugin-empty-artwork] {'), 'custom wallpaper keeps the centered hint');
  env.sync({ source: 'url', url: b, blur: 5 });
  assert.equal(loads.length, 2, 'slider changes do not refetch the same image');
  env.sync({ source: 'builtin' });
  await flush();
  assert.ok(!env.css().includes(b));
  let writes = 0;
  env.localStorage.setItem = () => writes++;
  for (const fn of env.window.listeners.get('pagehide')) fn();
  assert.equal(writes, 0);
});

test('replacing an upload twice signals peers and releases obsolete blob URLs', async t => {
  const env = mounted(t);
  const revisions = new Set();
  const input = env.panel.querySelectorAll('input').find(el => el.type === 'file');
  env.sandbox.createImageBitmap = async () => ({ width: 100, height: 100, close() {} });
  for (const value of ['one', 'two']) {
    input.files = [new Blob([value], { type: 'image/png' })];
    input.dispatch('change');
    await flush();
    for (const fn of env.window.listeners.get('pagehide')) fn();
    const state = JSON.parse(env.localStorage.getItem(key));
    assert.equal(state.source, 'upload');
    revisions.add(state.uploadRevision);
  }
  assert.equal(revisions.size, 2);
  const revoked = [];
  env.sandbox.URL = class extends URL {
    static createObjectURL(blob) { return 'blob:test-' + blob.size; }
    static revokeObjectURL(url) { revoked.push(url); super.revokeObjectURL(url); }
  };
  env.idbData.set('custom-wallpaper', new Blob(['newest']));
  env.sync({ source: 'upload', uploadRevision: 'peer' });
  await flush();
  assert.ok(env.css().includes('blob:test-6'));
  env.sync({ source: 'builtin' });
  assert.ok(revoked.includes('blob:test-6'));
});

test('global panels share the wallpaper and palette, while composer rules stay in chat', t => {
  const env = mounted(t);
  const css = env.css();
  assert.match(css, /--wsk-veil-tint: .*var\(--wsk-paper\)/);
  assert.match(css, /\[data-we-wallpaper\]::before \{[^}]*background-image:/);
  assert.match(css, /\[data-global-panel\] \{[^}]*--wsk-page-alpha/);
  assert.doesNotMatch(css, /:has\(\[data-global-panel\]\)/);
  assert.equal(css.match(/background-image: url\(/g).length, 1);
  for (const page of ['data-plugin-panel', 'task-manager-page', 'skill-explorer', 'data-mnemon-surface']) {
    assert.ok(css.includes(page));
  }
  assert.match(css, /:not\(\[data-dsh-whale-panel\]\) body[^{}]* \[data-composer-card\]/);
  assert.match(css, /--wsk-rail: var\(--dsw-specific-sidebar-fill/);
  assert.match(css, /--wsk-base: var\(--dsw-alias-bg-base/);
  assert.match(css, /--dsw-specific-selector: color-mix\(in srgb, var\(--wsk-input-fill\)/);
  assert.doesNotMatch(css, /\[role="(?:dialog|menu|listbox)"\]|--dsw-alias-label-primary:/);
});

test('theme tints preserve previous custom colors, toggle independently and sync', async t => {
  const env = makeDom({ [key]: JSON.stringify({ __tuned: 3, composerColor: '#445566', sidebarOpacity: 0 }) });
  env.sandbox.__mod.apply(env.ctx);
  t.after(() => env.cleanups.forEach(fn => fn()));
  const style = env.document.documentElement.style;
  const panel = env.document.body.querySelector('#dsh-whale-skin-panel');
  const buttons = panel.querySelectorAll('.wsk-follow');
  assert.deepEqual(buttons.map(b => b.getAttribute('aria-pressed')), ['true', 'false', 'true']);
  assert.equal(style['--wsk-sidebar-alpha'], '0%');
  buttons[1].click();
  await flush();
  assert.equal(style['--wsk-follow-composer'], '100%');
  assert.equal(style['--wsk-composer-color'], '#445566');
  const swatch = panel.querySelectorAll('input').find(el => el.getAttribute('aria-label') === '输入框底色');
  swatch.value = '#112233';
  swatch.dispatch('input');
  swatch.dispatch('change');
  await flush();
  const saved = JSON.parse(env.localStorage.getItem(key));
  assert.equal(saved.followComposer, false);
  assert.equal(style['--wsk-follow-composer'], '0%');
  assert.equal(style['--wsk-follow-sidebar'], '100%');
  env.window.emitStorage({ key, newValue: JSON.stringify({ ...saved, followComposer: true }) });
  await flush();
  assert.equal(style['--wsk-follow-composer'], '100%');
  assert.equal(buttons[1].getAttribute('aria-pressed'), 'true');
});

test('art layout applies only to the built-in default crop and supports keyboard navigation', async t => {
  const env = mounted(t);
  assert.match(env.css(), /_composerHero/);
  assert.match(env.css(), /--dsh-composer-card-max-width: 1000px/);
  assert.match(env.css(), /margin-inline: auto/);
  assert.doesNotMatch(env.css(), /margin-inline-end: min\(46%/);
  assert.ok(env.css().includes('[data-plugin-empty-artwork] {'));
  const tabs = env.panel.querySelectorAll('[role="tab"]');
  tabs[0].dispatch('keydown', { key: 'ArrowLeft' });
  assert.equal(env.document.activeElement, tabs[2]);
  assert.equal(tabs[2].tabIndex, 0);
  tabs[2].dispatch('keydown', { key: 'Home' });
  assert.equal(env.document.activeElement, tabs[0]);
  env.panel.querySelectorAll('[role="switch"]').find(el => el.textContent.includes('宽屏')).click();
  await flush();
  assert.doesNotMatch(env.css(), /_composerHero/);
  assert.ok(!env.css().includes('[data-plugin-empty-artwork] {'));
  env.sync({ artLayout: true, posX: 50 });
  await flush();
  assert.doesNotMatch(env.css(), /_composerHero/);
  env.sync({ artLayout: true, posX: 100 });
  await flush();
  assert.match(env.css(), /_composerHero/);
});

test('storage failures show the unsaved indicator', async t => {
  const env = mounted(t);
  env.localStorage.setItem = () => { throw new Error('quota'); };
  env.panel.querySelectorAll('button').find(el => el.textContent === '朦胧蓝调').click();
  await new Promise(resolve => setTimeout(resolve, 240));
  assert.ok(env.panel.textContent.includes('未保存'));
});

test('global wallpaper defaults on for upgrades, persists opt-out and follows other windows', async t => {
  const env = mounted(t);
  env.sync({ __tuned: 3, posX: 50, source: 'builtin' });
  await flush();
  const toggle = env.panel.querySelectorAll('[role="switch"]').find(el => el.textContent.includes('在插件'));
  assert.equal(toggle.getAttribute('aria-checked'), 'true');
  assert.equal(toggle.style.display || '', '', 'independent of wide-screen art layout');
  toggle.click();
  await flush();
  for (const fn of env.window.listeners.get('pagehide')) fn();
  const saved = JSON.parse(env.localStorage.getItem(key));
  assert.equal(saved.globalWallpaper, false);
  assert.equal(saved.posX, 50);
  assert.equal(toggle.getAttribute('aria-checked'), 'false');
  assert.match(env.css(), /:not\(\[data-dsh-whale-panel\]\) body[^{}]*::before \{[^}]*background-image:/);
  assert.ok(!env.css().includes(':has([data-global-panel])'));
  assert.match(env.css(), /\[data-dsh-whale-panel\] body[^{}]* #root/);
  assert.ok(!env.css().includes('--wsk-page-alpha'));
  const reloaded = makeDom({ [key]: JSON.stringify(saved) });
  reloaded.sandbox.__mod.apply(reloaded.ctx);
  t.after(() => reloaded.cleanups.forEach(fn => fn()));
  assert.match(reloaded.document.head.querySelector('style').textContent, /\[data-dsh-whale-panel\] body[^{}]* #root/);
  env.sync({ ...saved, globalWallpaper: true });
  await flush();
  assert.equal(toggle.getAttribute('aria-checked'), 'true');
  assert.ok(env.css().includes('--wsk-page-alpha'));
});

test('panel tracking handles nested mounts, multiple panels and cleanup without rescanning chat', () => {
  const env = makeDom();
  const { body, documentElement: html, createElement } = env.document;
  const flag = 'data-dsh-whale-panel';
  const a = createElement('main');
  a.setAttribute('data-global-panel', '');
  body.append(a);
  env.sandbox.__mod.apply(env.ctx);
  const observer = env.observers.find(o => o.opts.attributeFilter?.includes('data-global-panel'));
  const notify = (...addedNodes) => observer.cb([{ type: 'childList', addedNodes }]);
  assert.ok(html.hasAttribute(flag));
  const b = createElement('main');
  b.setAttribute('data-global-panel', '');
  body.append(b);
  a.remove();
  notify(b);
  assert.ok(html.hasAttribute(flag));
  b.removeAttribute('data-global-panel');
  observer.cb([{ type: 'attributes', target: b }]);
  assert.ok(!html.hasAttribute(flag));

  const query = body.querySelector.bind(body);
  body.querySelector = () => assert.fail('ordinary edits must not search the whole document');
  const line = createElement('p');
  line.append(createElement('span'));
  body.append(line);
  notify({ nodeType: 3 }, line, a);
  assert.ok(!html.hasAttribute(flag));
  b.append(a);
  notify(b);
  assert.ok(html.hasAttribute(flag));
  body.querySelector = query;
  b.remove();
  notify();
  assert.ok(!html.hasAttribute(flag));
  line.setAttribute('data-global-panel', '');
  observer.cb([{ type: 'attributes', target: line }]);
  assert.ok(html.hasAttribute(flag));
  env.cleanups.forEach(fn => fn());
  assert.ok(observer.disconnected);
  assert.ok(!html.hasAttribute(flag));
});
