window.__ModuleLoader__.load({
  id: 'dsh-whale-skin',
  factory(require) {
    const SETTINGS_KEY = 'dsh-whale-skin:settings:v6';
    const PREVIOUS_KEY = 'dsh-whale-skin:settings:v5';
    const DB_NAME = 'dsh-whale-skin';
    const DB_STORE = 'kv';
    const DB_WALL_KEY = 'custom-wallpaper';
    const BUILTIN_WALLPAPER = new URL('/plugins/dsh-whale-skin/assets/background.webp', window.location.origin).href;

    const TEXT_FONT = '"Noto Serif SC", "Songti SC", SimSun, Georgia, serif';
    const CODE_FONT = '"Cascadia Mono", Consolas, ui-monospace, monospace';
    const IMMERSIVE = { opacity: 0.52, blur: 1, saturate: 108, cardTint: 0.16, hairline: true, protect: true };

    const DEFAULTS = {
      ...IMMERSIVE,
      fit: 'cover',
      posX: 100,
      posY: 50,
      source: 'builtin',
      url: '',
    };

    const PRESETS = [
      { id: 'read', name: '清晰阅读', v: { opacity: 0.88, blur: 8, saturate: 105, cardTint: 0.14 } },
      { id: 'glass', name: '通透毛玻璃', v: { opacity: 0.72, blur: 5, saturate: 115, cardTint: 0.1 } },
      { id: 'immerse', name: '沉浸壁纸', v: IMMERSIVE },
    ];

    function clamp(v, min, max, fallback) {
      const n = Number(v);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
    }

    function imageUrl(value) {
      if (typeof value !== 'string' || value.length > 2048 || /[\u0000-\u001f\u007f]/.test(value)) return '';
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 2048) return '';
        return url.href;
      } catch { return ''; }
    }

    function sanitize(raw) {
      const s = Object.assign({}, DEFAULTS, raw || {});
      s.opacity = clamp(s.opacity, 0.15, 0.96, DEFAULTS.opacity);
      s.blur = clamp(s.blur, 0, 40, DEFAULTS.blur);
      s.saturate = clamp(s.saturate, 80, 180, DEFAULTS.saturate);
      s.cardTint = clamp(s.cardTint, 0, 0.4, DEFAULTS.cardTint);
      s.fit = ['cover', 'contain', 'stretch'].includes(s.fit) ? s.fit : DEFAULTS.fit;
      s.posX = clamp(s.posX, 0, 100, DEFAULTS.posX);
      s.posY = clamp(s.posY, 0, 100, DEFAULTS.posY);
      s.hairline = s.hairline !== false;
      s.protect = s.protect !== false;
      s.source = ['builtin', 'upload', 'url'].includes(s.source) ? s.source : 'builtin';
      s.url = imageUrl(s.url);
      if (s.source === 'url' && !s.url) s.source = 'builtin';
      return s;
    }

    function loadSettings() {
      try {
        const cur = localStorage.getItem(SETTINGS_KEY);
        if (cur) return sanitize(JSON.parse(cur));
        // Keep the existing wallpaper and crop, with fresh appearance defaults.
        const previous = localStorage.getItem(PREVIOUS_KEY);
        if (previous) {
          const { source, url, fit, posX, posY } = sanitize(JSON.parse(previous));
          return { ...DEFAULTS, source, url, fit, posX, posY };
        }
      } catch {}
      return { ...DEFAULTS };
    }

    function openDb() {
      return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
          reject(new Error('IndexedDB unavailable'));
          return;
        }
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    async function idbWrite(key, value) {
      const db = await openDb();
      try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, 'readwrite');
          tx.objectStore(DB_STORE).put(value, key);
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error);
          tx.onabort = () => reject(tx.error);
        });
      } finally {
        db.close();
      }
    }

    async function idbRead(key) {
      const db = await openDb();
      try {
        return await new Promise((resolve, reject) => {
          const req = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(key);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
      } finally {
        db.close();
      }
    }

    function cssUrl(u) {
      return 'url("' + String(u).replace(/\\/g, '%5C').replace(/"/g, '%22').replace(/\s+/g, '%20') + '")';
    }

    function panelCss(p, prefix, extraSelectors) {
      const scope = (sel) => `${prefix} ${sel}${extraSelectors ? extraSelectors.map((base) => `, ${base} ${sel}`).join('') : ''}`;
      return `
${scope('.wsk-body')} { padding: 14px 15px 13px; font-family: ${TEXT_FONT} !important; color: ${p.ink} !important; font-size: 12.5px; line-height: 1.45; }
${scope('.wsk-head')} { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
${scope('.wsk-title')} { font-family: ${TEXT_FONT} !important; font-size: 15px; font-weight: 600; color: ${p.ink} !important; }
${scope('.wsk-subtitle')} { font-size: 11px; color: ${p.sub} !important; margin-top: 2px; }
${scope('.wsk-close')} { border: 0; background: transparent !important; color: ${p.sub} !important; cursor: pointer; font-size: 16px; padding: 0 3px; line-height: 1.2; font-family: ${TEXT_FONT} !important; }
${scope('.wsk-close:hover')} { color: ${p.accent} !important; }
${scope('.wsk-presets')} { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 12px; }
${scope('.wsk-btn')} {
  min-height: 28px; padding: 4px 8px; border-radius: 8px;
  border: 1px solid ${p.border} !important;
  background: ${p.btnBg} !important; color: ${p.ink} !important;
  cursor: pointer; font-family: ${TEXT_FONT} !important; font-size: 12px; font-weight: 500;
  transition: border-color .15s ease, color .15s ease;
}
${scope('.wsk-btn:hover')} { border-color: ${p.accent} !important; color: ${p.accent} !important; }
${scope('.wsk-btn[data-active="true"]')} { border-color: ${p.accent} !important; color: ${p.accent} !important; background: ${p.activeBg} !important; }
${scope('.wsk-sec')} { margin: 13px 0 7px; font-size: 11px; font-weight: 600; letter-spacing: .06em; color: ${p.sub} !important; }
${scope('.wsk-preview')} { height: 74px; border-radius: 10px; border: 1px solid ${p.border} !important; background-size: cover; background-position: center; position: relative; overflow: hidden; margin-bottom: 7px; }
${scope('.wsk-preview-tag')} { position: absolute; left: 7px; bottom: 6px; font-size: 11.5px; line-height: 1.3; padding: 2px 7px; border-radius: 6px; background: rgba(25, 23, 20, 0.78) !important; color: #fffaf0 !important; }
${scope('.wsk-src-btns')} { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
${scope('.wsk-url-row')} { display: flex; gap: 6px; margin-top: 7px; }
${scope('.wsk-input')} {
  flex: 1; min-width: 0; height: 29px; padding: 0 9px; border-radius: 8px;
  border: 1px solid ${p.border} !important; background: ${p.inputBg} !important;
  color: ${p.ink} !important; font-family: ${TEXT_FONT} !important; font-size: 12px; outline: none;
}
${scope('.wsk-input:focus')} { border-color: ${p.accent} !important; }
${scope('.wsk-status')} { font-size: 11px; color: ${p.sub} !important; margin-top: 6px; }
${scope('.wsk-status[data-error="true"]')} { color: #f08075 !important; }
${scope('.wsk-status:empty')} { display: none; }
${scope('.wsk-fit-row')} { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
${scope('.wsk-seg')} { display: inline-flex; padding: 2px; border-radius: 9px; background: ${p.segBg} !important; gap: 2px; flex: 1; }
${scope('.wsk-seg button')} { flex: 1; height: 25px; border: 0; border-radius: 7px; background: transparent !important; color: ${p.sub} !important; font-family: ${TEXT_FONT} !important; font-size: 12px; cursor: pointer; }
${scope('.wsk-seg button[data-active="true"]')} { background: ${p.segActiveBg} !important; color: ${p.ink} !important; font-weight: 500; box-shadow: 0 1px 3px rgba(0,0,0,0.22); }
${scope('.wsk-pos-wrap')} { display: flex; align-items: center; gap: 8px; }
${scope('.wsk-pos-label')} { font-size: 11px; color: ${p.sub} !important; }
${scope('.wsk-grid')} { display: grid; grid-template-columns: repeat(3, 10px); grid-template-rows: repeat(3, 10px); gap: 3px; padding: 4px; border-radius: 8px; background: ${p.segBg} !important; }
${scope('.wsk-grid button')} { padding: 0; border: 0; border-radius: 3px; background: ${p.gridDot} !important; cursor: pointer; }
${scope('.wsk-grid button[data-active="true"]')} { background: ${p.accent} !important; }
${scope('.ws-row')} { margin: 8px 0; }
${scope('.ws-label')} { display: flex; justify-content: space-between; margin-bottom: 3px; font-size: 12px; }
${scope('.ws-label span')} { color: ${p.ink} !important; }
${scope('.ws-label .ws-val')} { color: ${p.sub} !important; font-variant-numeric: tabular-nums; font-size: 12px; }
${scope('input[type="range"]')} { width: 100%; margin: 0; accent-color: ${p.accent} !important; cursor: pointer; height: 16px; background: transparent !important; }
${scope('.wsk-toggle-row')} { width: 100%; border: none; background: transparent !important; font: inherit; display: flex; align-items: center; justify-content: space-between; padding: 6px 0; font-size: 12px; cursor: pointer; gap: 10px; }
${scope('.wsk-toggle-row > span')} { color: ${p.ink} !important; }
${scope('.wsk-switch')} { position: relative; width: 30px; height: 18px; border-radius: 999px; flex-shrink: 0; background: ${p.switchOff} !important; border: 0; padding: 0; cursor: pointer; transition: background .15s ease; }
${scope('.wsk-switch::after')} { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fffdf8 !important; box-shadow: 0 1px 3px rgba(0,0,0,0.3); transition: transform .15s ease; }
${scope('.wsk-switch[data-on="true"]')} { background: ${p.accent} !important; }
${scope('.wsk-switch[data-on="true"]::after')} { transform: translateX(12px); }
${scope('.wsk-foot')} { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; padding-top: 10px; border-top: 1px solid ${p.border} !important; }
${scope('.wsk-reset')} { border: 0; background: transparent !important; color: ${p.sub} !important; cursor: pointer; font-size: 12px; padding: 2px 0; font-family: ${TEXT_FONT} !important; }
${scope('.wsk-reset:hover')} { color: ${p.accent} !important; }
${scope('.wsk-note')} { font-size: 11.5px; color: ${p.sub} !important; opacity: 0.9; }
`;
    }

    function buildCss(s, wallUrl) {
      const H = 'html:root[data-dsh-whale-skin="1"]';
      const HD = 'html[data-dsh-whale-skin="1"][data-ds-theme-source="dark"]';
      const HDB = 'html[data-dsh-whale-skin="1"]:has(body[data-ds-dark-theme])';
      const BD = 'body[data-we-wallpaper]:is([data-dsh-claude-style], body)';
      const PBD = `${H} ${BD}`;
      const dpbd = (suffix) => [`${HD} ${BD}${suffix || ""}`, `${HDB} ${BD}${suffix || ""}`].join(', ');

      const pct = (v) => `${Math.round(v * 10000) / 100}%`;
      // One uninterrupted wash across the window, including the Windows caption
      // and the empty conversation header. Blend the rail tint in horizontally.
      const darkAlpha = s.protect ? Math.min(0.96, s.opacity + 0.16) : s.opacity;
      const wash = opacity => {
        const mix = tint => 'color-mix(in srgb, var(--wsk-paper) ' +
          pct(opacity + (1 - opacity) * tint) + ', transparent)';
        if (!s.protect) return mix(0);
        return 'linear-gradient(to right, ' + mix(0.29) + ' 0%, ' + mix(0.19) + ' min(32vw, 400px))';
      };
      const composerAlpha = s.protect ? Math.max(s.opacity, 0.88) : s.opacity;
      const elevatedAlpha = Math.min(0.96, s.opacity + s.cardTint);
      const popoverAlpha = s.protect ? Math.max(s.opacity, 0.94) : Math.max(s.opacity, 0.85);
      const codeAlpha = s.protect ? Math.max(s.opacity, 0.84) : s.opacity;

      const COLS = [
        'aside',
        '[class$="_sidebarCol"]', '[class*="_sidebarCol "]',
        '[class$="_centerCol"]', '[class*="_centerCol "]',
        '[class$="_rightbarCol"]', '[class*="_rightbarCol "]',
        '[data-pane="sidebar"]', '[data-pane="conversation"]', '[data-rightbar-col]',
        '[data-slot="sidebar-column"]', '[data-slot="center-column"]', '[data-slot="rightbar-column"]',
        '[data-slot="top-strip"]', '[class$="_topStrip"]', '[class*="_topStrip "]',
        '[data-composer-seat]', '[class$="_composerSeat"]', '[class*="_composerSeat "]',
        '[class$="_inputArea"]', '[class*="_inputArea "]',
        '[class$="_composerArea"]', '[class*="_composerArea "]', '[class$="_composerWrap"]', '[class*="_composerWrap "]',
        '[class$="_bottomArea"]', '[class*="_bottomArea "]', '[class$="_footerBar"]', '[class*="_footerBar "]',
        '[class$="_taskDock"]', '[class*="_taskDock "]', '[data-chat-running]', '[data-chat-running] > div',
        '[class$="_header"]', '[class*="_header "]'
      ].map((sel) => `${PBD} :is(${sel})`).join(',');

      const PSEUDO = [
        '[data-composer-seat]::before', '[data-composer-seat]::after',
        '[class$="_composerSeat"]::before', '[class*="_composerSeat "]::before', '[class*="_composerSeat "]::after',
        '[data-phase="active"] [data-composer-seat]::before',
        '[data-phase="active"] [data-composer-seat]::after',
        '[data-content-phase="active"] [data-composer-seat]::after',
        '[data-dsh-claude-transcript] [data-composer-seat]::before',
        '[data-dsh-claude-transcript] [data-composer-seat]::after'
      ].map((sel) => `${PBD} ${sel}`).join(',');

      const CARD_SEL = [
        '[data-dsh-claude-question-surface]', '.dsh-claude-popover-card',
        '[data-dsh-claude-account-menu]', '[data-dsh-claude-more-menu]', '[data-dsh-claude-hero-menu]', '.dsh-claude-account-popover'
      ].map((sel) => `${PBD} ${sel}`).join(',');
      const CARD_DARK_SEL = [
        '[data-dsh-claude-question-surface]', '.dsh-claude-popover-card',
        '[data-dsh-claude-account-menu]', '[data-dsh-claude-more-menu]', '[data-dsh-claude-hero-menu]', '.dsh-claude-account-popover'
      ].map((sel) => dpbd(` ${sel}`)).join(', ');

      const POP_SEL = '[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],.dsh-claude-workshop-dialog,.dsh-claude-search-dialog';

      const lightPanel = {
        ink: '#292524', sub: '#575046', accent: '#355a83', border: 'rgba(90,72,50,0.16)',
        btnBg: 'rgba(255,253,248,0.85)', activeBg: 'rgba(87,126,173,0.13)', inputBg: '#fffdf8',
        segBg: 'rgba(120,100,80,0.1)', segActiveBg: '#fffdf8', gridDot: 'rgba(120,100,80,0.3)', switchOff: 'rgba(140,125,110,0.32)',
      };
      const darkPanel = {
        ink: '#f7f3ec', sub: '#d2cabf', accent: '#bdd9ff', border: 'rgba(255,248,235,0.14)',
        btnBg: 'rgba(255,250,240,0.08)', activeBg: 'rgba(118,160,213,0.20)', inputBg: 'rgba(20,19,18,0.55)',
        segBg: 'rgba(255,250,240,0.08)', segActiveBg: '#3a3733', gridDot: 'rgba(255,250,240,0.24)', switchOff: 'rgba(140,125,110,0.32)',
      };

      return `
${H} {
  background-color: #f7f1e3 !important;
  background-image: ${cssUrl(wallUrl)} !important;
  background-repeat: no-repeat !important;
  background-size: ${s.fit === 'stretch' ? '100% 100%' : s.fit} !important;
  background-position: ${s.posX}% ${s.posY}% !important;
  background-attachment: fixed !important;
}
${HD}, ${HDB} { background-color: #191919 !important; }

${PBD}, ${PBD} #root {
  background-color: transparent !important;
  background-image: none !important;
}

${PBD} {
  color: #171f2e !important;
  --dsw-font-family: ${TEXT_FONT} !important;
  --dsw-font-family-brand: ${TEXT_FONT} !important;
  --dsh-font-family-text: ${TEXT_FONT} !important;
  --dsh-font-family-text-default: ${TEXT_FONT} !important;
  --ds-font-family-code: ${CODE_FONT} !important;
  --dsh-font-family-code: ${CODE_FONT} !important;
  --dsh-font-family-code-default: ${CODE_FONT} !important;
  --dsw-font-markdown-code-font-family: ${CODE_FONT} !important;
  --dsw-font-markdown-code-block-font-family: ${CODE_FONT} !important;
  --dsw-font-markdown-code-block-small-font-family: ${CODE_FONT} !important;
  --dsh-claude-font-code: ${CODE_FONT} !important;
  --dsh-claude-font-brand: ${TEXT_FONT} !important;
  --dsh-claude-font-ui: ${TEXT_FONT} !important;
  --dsh-claude-font-prose: ${TEXT_FONT} !important;
  --dsh-claude-font-serif: ${TEXT_FONT} !important;
  --dsw-alias-label-primary: #121a29 !important;
  --dsw-alias-label-secondary: #1d2839 !important;
  --dsw-alias-label-tertiary: #263244 !important;
  --dsw-alias-label-caption: #263244 !important;
  --dsw-alias-label-dimmed: #263244 !important;
  --dsw-alias-label-primary-dimmed: #1d2839 !important;
  --wsk-paper: #fffaf1;
  --wsk-edge: rgba(255,252,246,.78);
  --wsk-accent: #34567d;
  --dsw-specific-sidebar-fill: transparent !important;
  --dsw-specific-sidebar-tint: transparent !important;
  --dsw-specific-sidebar-wash-top: transparent !important;
  --dsw-specific-sidebar-wash-bottom: transparent !important;
  --dsw-specific-input-major: color-mix(in srgb, #fffdf8 ${pct(composerAlpha)}, transparent) !important;
  --dsw-specific-bubble: color-mix(in srgb, #fbf8f1 ${pct(Math.max(elevatedAlpha, 0.78))}, transparent) !important;
  --dsw-alias-markdown-code-block: color-mix(in srgb, #f1ede4 ${pct(codeAlpha)}, transparent) !important;
  --dsw-alias-markdown-code-block-banner: color-mix(in srgb, #f1ede4 ${pct(codeAlpha)}, transparent) !important;
  --dsw-alias-markdown-inline-code: color-mix(in srgb, #f1ede4 ${pct(codeAlpha)}, transparent) !important;
}

${dpbd('')} {
  color: #faf9f5 !important;
  --dsw-alias-label-primary: #fffdf9 !important;
  --dsw-alias-label-secondary: #f2f5fc !important;
  --dsw-alias-label-tertiary: #e4ecf9 !important;
  --dsw-alias-label-caption: #e4ecf9 !important;
  --dsw-alias-label-dimmed: #e4ecf9 !important;
  --dsw-alias-label-primary-dimmed: #f2f5fc !important;
  --wsk-paper: #101a2b;
  --wsk-edge: rgba(5,13,28,.88);
  --wsk-accent: #bed9ff;
  --dsw-specific-input-major: color-mix(in srgb, #2c2a27 ${pct(composerAlpha)}, transparent) !important;
  --dsw-specific-bubble: color-mix(in srgb, #2b2926 ${pct(Math.max(elevatedAlpha, 0.78))}, transparent) !important;
  --dsw-alias-markdown-code-block: color-mix(in srgb, #1e1d1b ${pct(codeAlpha)}, transparent) !important;
  --dsw-alias-markdown-code-block-banner: color-mix(in srgb, #1e1d1b ${pct(codeAlpha)}, transparent) !important;
  --dsw-alias-markdown-inline-code: color-mix(in srgb, #1e1d1b ${pct(codeAlpha)}, transparent) !important;
}

/* Single unified frosted sheet: high specificity beats dsh-claude-style native wallpaper veil */
${PBD}::after {
  content: "" !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: -1 !important;
  pointer-events: none !important;
  opacity: 1 !important;
  background: ${wash(s.opacity)} !important;
  -webkit-backdrop-filter: blur(${s.blur}px) saturate(${s.saturate / 100}) !important;
  backdrop-filter: blur(${s.blur}px) saturate(${s.saturate / 100}) !important;
}
${dpbd('::after')} {
  background: ${wash(darkAlpha)} !important;
}

${COLS} {
  background-color: transparent !important;
  background-image: none !important;
}

${PBD} [data-variant="think"][data-expanded] [data-disclosure-header],
${PBD} [class*="_stickyHeader"], ${PBD} [class$="_stickyHeader"] {
  background-color: transparent !important;
}
${PSEUDO} {
  background: transparent !important;
  display: none !important;
}

${CARD_SEL} {
  background-color: color-mix(in srgb, #fbf8f1 ${pct(elevatedAlpha)}, transparent) !important;
  background-image: none !important;
  border-color: ${s.hairline ? 'rgba(90,72,50,0.14)' : 'transparent'} !important;
}
${CARD_DARK_SEL} {
  background-color: color-mix(in srgb, #2b2926 ${pct(Math.max(elevatedAlpha, 0.72))}, transparent) !important;
  border-color: ${s.hairline ? 'rgba(255,248,235,0.12)' : 'transparent'} !important;
}

${PBD} [data-composer-card] {
  background-color: color-mix(in srgb, #fffdf8 ${pct(composerAlpha)}, transparent) !important;
  background-image: none !important;
  border-color: ${s.hairline ? 'rgba(90,72,50,0.15)' : 'transparent'} !important;
}
${dpbd(' [data-composer-card]')} {
  background-color: color-mix(in srgb, #2c2a27 ${pct(composerAlpha)}, transparent) !important;
  border-color: ${s.hairline ? 'rgba(255,248,235,0.14)' : 'transparent'} !important;
}

${PBD} :is(${POP_SEL}) {
  background-color: color-mix(in srgb, #fbf8f1 ${pct(popoverAlpha)}, transparent) !important;
  background-image: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
${dpbd(` :is(${POP_SEL})`)} {
  background-color: color-mix(in srgb, #262523 ${pct(popoverAlpha)}, transparent) !important;
}

${PBD}, ${PBD} :where(#root, button, input, textarea, select, [contenteditable="true"]) {
  font-family: ${TEXT_FONT} !important;
}
${PBD} #root :not(code, pre, kbd, samp, code *, pre *, kbd *, samp *, .katex, .katex *, [class*="monaco-"], .monaco-editor *, .xterm *, [class*="iconfont"], [class*="material-symbols"]) {
  font-family: ${TEXT_FONT} !important;
}
${PBD} :is(pre, code, kbd, samp, pre *, code *, kbd *, samp *):not(.katex, .katex *) {
  font-family: ${CODE_FONT} !important;
  text-shadow: none;
}

${PBD} :is([data-conversation-scroll], [data-dsh-header-band], header[data-window-drag]:has([data-conversation-header-leading])) {
  background: transparent !important;
}
${PBD} header[data-window-drag]:is([class$="_headerBlank"], [class*="_headerBlank "]) {
  border-bottom: 0 !important;
  box-shadow: none !important;
}
${PBD} :is([data-pane="sidebar"], [data-slot="sidebar-column"], [class*="_sidebarCol"], [data-rightbar-col],
  [data-slot="top-strip"], [data-dsh-header-band], [data-conversation-scroll], [data-dsh-claude-transcript]) {
  text-shadow: ${s.protect ? '0 1px 2px var(--wsk-edge)' : 'none'};
}
${PBD} :is([data-pane="sidebar"], [data-slot="sidebar-column"], [class*="_sidebarCol"], [data-dsh-header-band],
  [data-slot="top-strip"], [data-rightbar-col]) :is(button, label, time, small, [role="tab"], [role="treeitem"]) {
  font-weight: 600;
}
${PBD} :is([data-conversation-scroll], [data-dsh-claude-transcript], [data-markdown], article) :is(p, li, blockquote):not(pre *, code *, .katex *) {
  line-height: 1.78;
  font-weight: 500;
}
${PBD} :is(textarea, input)::placeholder {
  color: var(--dsw-alias-label-tertiary) !important;
  opacity: 1;
}

${PBD} #root .wsk-greeting {
  display: inline-block;
  max-width: 100%;
  font-size: min(1em, 6vw);
  line-height: 1.35;
  text-align: center;
  text-wrap: balance;
  text-shadow: ${s.protect ? '0 1px 3px var(--wsk-edge)' : 'none'};
}
${PBD} #root .wsk-greeting > svg {
  display: inline-block;
  vertical-align: 0.58em;
  margin-left: 0.08em;
  color: #976325;
  pointer-events: none;
}
${dpbd(' #root .wsk-greeting > svg')} { color: #ffda92; }

/* Electron's title-bar drag area ignores CSS stacking order. */
.wsk-header-seat, #dsh-whale-skin-trigger, #dsh-whale-skin-panel {
  -webkit-app-region: no-drag !important; app-region: no-drag !important;
  pointer-events: auto !important;
}
.wsk-header-seat { display: inline-flex; flex: none; align-items: center; position: relative; z-index: 10; }
#dsh-whale-skin-trigger {
  display: inline-flex !important; align-items: center; justify-content: center; gap: 5px;
  height: 28px; padding: 0 7px; border-radius: 8px; white-space: nowrap;
  border: 0 !important; cursor: pointer; font: 500 12px/1 ${TEXT_FONT} !important;
  background: transparent !important; color: var(--dsw-alias-label-secondary, #453f38) !important;
  opacity: 1 !important; visibility: visible !important; flex: none; touch-action: manipulation;
}
#dsh-whale-skin-trigger > * { pointer-events: none !important; }
#dsh-whale-skin-trigger svg { width: 16px; height: 16px; }
#dsh-whale-skin-trigger:is(:hover, [data-active="true"]) {
  background: rgba(91,129,173,.16) !important; color: var(--wsk-accent) !important;
}
#dsh-whale-skin-trigger:focus-visible { outline: 2px solid var(--wsk-accent); outline-offset: 1px; }
#dsh-whale-skin-trigger[data-docked="false"] {
  position: fixed; top: max(48px, calc(var(--dsh-windows-titlebar-height, 40px) + 8px));
  right: 16px; z-index: 2100;
  box-shadow: none !important; text-shadow: 0 1px 2px var(--wsk-edge);
  transition: background-color .15s ease, color .15s ease;
}
@media (prefers-reduced-motion: reduce) {
  #dsh-whale-skin-trigger[data-docked="false"] { transition: none; }
}
@media (max-width: 780px) {
  #dsh-whale-skin-trigger[data-docked="true"] { width: 28px; padding: 0; }
  #dsh-whale-skin-trigger[data-docked="true"] span { display: none; }
}

#dsh-whale-skin-panel {
  display: none; width: min(320px, calc(100vw - 24px)); max-height: calc(100vh - 72px); overflow-y: auto;
  box-sizing: border-box; inset: auto; margin: 0; padding: 0; overscroll-behavior: contain;
  border-radius: 12px; position: fixed; z-index: 2147483000;
  -webkit-backdrop-filter: blur(28px) saturate(1.15);
  backdrop-filter: blur(28px) saturate(1.15);
}
#dsh-whale-skin-panel[data-open="true"] { display: block; }
${H} #dsh-whale-skin-panel {
  background: rgba(251, 248, 241, ${Math.max(0.96, popoverAlpha)}) !important;
  border: 1px solid rgba(90,72,50,0.16); box-shadow: 0 16px 44px rgba(0,0,0,0.28);
}
${HD} #dsh-whale-skin-panel, ${HDB} #dsh-whale-skin-panel {
  background: rgba(36, 35, 33, ${Math.max(0.96, popoverAlpha)}) !important;
  border: 1px solid rgba(255,248,235,0.14); box-shadow: 0 16px 44px rgba(0,0,0,0.42);
}

${panelCss(lightPanel, `${H} #dsh-whale-skin-panel`)}
${panelCss(darkPanel, `${HD} #dsh-whale-skin-panel`, [`${HDB} #dsh-whale-skin-panel`])}
`;
    }

    function createStore(onChange) {
      let state = loadSettings();
      let uploadBlobUrl = null;
      let disposed = false;
      let generation = 0;
      let cancelLoad;
      let remoteReady = '';
      let warning = '';
      let saved = true;
      const listeners = new Set();

      function effectiveUrl() {
        if (state.source === 'upload' && uploadBlobUrl) return uploadBlobUrl;
        if (state.source === 'url' && state.url === remoteReady && remoteReady) return remoteReady;
        return BUILTIN_WALLPAPER;
      }

      function emit() {
        if (disposed) return;
        onChange(state, effectiveUrl());
        for (const fn of [...listeners]) fn(state);
      }

      function nextSource() {
        generation++;
        cancelLoad?.();
        warning = '';
        return generation;
      }

      function checkImage(url) {
        return new Promise((resolve, reject) => {
          const im = new Image();
          im.referrerPolicy = 'no-referrer';
          const finish = error => {
            clearTimeout(timer);
            im.onload = im.onerror = cancelLoad = null;
            if (error) { im.removeAttribute('src'); reject(error); }
            else resolve();
          };
          const timer = setTimeout(() => finish(new Error('图片加载超时')), 12000);
          cancelLoad = () => finish(new Error('已取消更换壁纸'));
          im.onload = () => finish(im.naturalWidth ? null : new Error('链接不是有效图片'));
          im.onerror = () => finish(new Error('无法加载这张图片'));
          im.src = url;
        });
      }

      return {
        get: () => state,
        warning: () => warning,
        saved: () => saved,
        effectiveUrl,
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
        set(patch) {
          if (disposed) return;
          if (patch.source) nextSource();
          state = sanitize({ ...state, ...patch });
          try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state)); saved = true; }
          catch { saved = false; }
          emit();
        },
        reset() { this.set(DEFAULTS); },
        dispose() {
          disposed = true;
          nextSource();
          listeners.clear();
          if (uploadBlobUrl) URL.revokeObjectURL(uploadBlobUrl);
        },
        async restoreWallpaper() {
          const stamp = generation;
          try {
            if (state.source === 'upload') {
              const blob = await idbRead(DB_WALL_KEY);
              if (disposed || stamp !== generation) return;
              if (!blob?.size) throw new Error('本地壁纸不可用');
              uploadBlobUrl = URL.createObjectURL(blob);
            } else if (state.source === 'url') {
              const url = state.url;
              await checkImage(url);
              if (disposed || stamp !== generation) return;
              remoteReady = url;
            } else return;
          } catch {
            if (disposed || stamp !== generation) return;
            warning = '壁纸加载失败，已临时显示默认插画。';
          }
          emit();
        },
        async importFile(file) {
          if (!file || !file.type.startsWith('image/')) throw new Error('请选择图片文件');
          if (file.size > 32 * 1024 * 1024) throw new Error('请选择不超过 32 MB 的图片');
          const stamp = nextSource();
          let bitmap = null, srcUrl = null, width = 0, height = 0, drawSrc = null;
          try {
            if (typeof createImageBitmap === 'function') {
              bitmap = await createImageBitmap(file);
              drawSrc = bitmap; width = bitmap.width; height = bitmap.height;
            }
          } catch { bitmap = null; }
          if (!drawSrc) {
            srcUrl = URL.createObjectURL(file);
            const img = await new Promise((resolve, reject) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.onerror = () => { URL.revokeObjectURL(srcUrl); reject(new Error('无法解析该图片')); };
              im.src = srcUrl;
            });
            drawSrc = img; width = img.naturalWidth; height = img.naturalHeight;
          }
          try {
            if (!width || !height) throw new Error('图片尺寸无效');
            const scale = Math.min(1, 2560 / Math.max(width, height));
            const w = Math.max(1, Math.round(width * scale));
            const h = Math.max(1, Math.round(height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            canvas.getContext('2d').drawImage(drawSrc, 0, 0, w, h);
            const outBlob = await new Promise((resolve) => {
              if (canvas.toBlob) canvas.toBlob((b) => resolve(b), 'image/webp', 0.88);
              else resolve(null);
            });
            if (!outBlob || !outBlob.size) throw new Error('图片压缩失败');
            if (disposed || stamp !== generation) return false;
            await idbWrite(DB_WALL_KEY, outBlob);
            if (disposed || stamp !== generation) return false;
            if (uploadBlobUrl) URL.revokeObjectURL(uploadBlobUrl);
            uploadBlobUrl = URL.createObjectURL(outBlob);
            this.set({ source: 'upload' });
            return true;
          } finally {
            if (bitmap && bitmap.close) bitmap.close();
            if (srcUrl) URL.revokeObjectURL(srcUrl);
          }
        },
        async applyUrl(rawUrl) {
          const u = imageUrl(String(rawUrl || '').trim());
          if (!u) throw new Error('请输入有效的 HTTP(S) 图片链接，请勿包含登录信息');
          const stamp = nextSource();
          await checkImage(u);
          if (disposed || stamp !== generation) return false;
          remoteReady = u;
          this.set({ url: u, source: 'url' });
          return true;
        },
      };
    }

    function renderPanel(container, store, opts) {
      const options = Object.assign({ showHeader: true, onClose: null }, opts || {});
      const root = document.createElement('div');
      root.className = 'wsk-body';

      if (options.showHeader) {
        const head = document.createElement('div');
        head.className = 'wsk-head';
        const left = document.createElement('div');
        const t = document.createElement('div');
        t.className = 'wsk-title';
        t.textContent = '背景皮肤';
        const sub = document.createElement('div');
        sub.className = 'wsk-subtitle';
        sub.textContent = '大肥鱼插画 · 水彩与纸纹';
        left.append(t, sub);
        const closeBtn = document.createElement('button');
        closeBtn.className = 'wsk-close';
        closeBtn.type = 'button';
        closeBtn.textContent = '×';
        closeBtn.title = '收起';
        closeBtn.addEventListener('click', () => {
          if (typeof options.onClose === 'function') options.onClose();
        });
        head.append(left, closeBtn);
        root.appendChild(head);
      }

      const presetsEl = document.createElement('div');
      presetsEl.className = 'wsk-presets';
      const presetBtns = PRESETS.map((p) => {
        const b = makeBtn(p.name);
        b.addEventListener('click', () => store.set(Object.assign({}, p.v)));
        presetsEl.appendChild(b);
        return { el: b, def: p };
      });
      root.appendChild(presetsEl);

      root.appendChild(sectionTitle('壁纸'));
      const preview = document.createElement('div');
      preview.className = 'wsk-preview';
      const previewTag = document.createElement('div');
      previewTag.className = 'wsk-preview-tag';
      preview.appendChild(previewTag);
      root.appendChild(preview);

      const srcBtns = document.createElement('div');
      srcBtns.className = 'wsk-src-btns';
      const btnBuiltin = makeBtn('默认插画');
      const btnUpload = makeBtn('本地上传');
      const btnUrl = makeBtn('图片链接');
      srcBtns.append(btnBuiltin, btnUpload, btnUrl);
      root.appendChild(srcBtns);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.style.display = 'none';
      root.appendChild(fileInput);

      const urlRow = document.createElement('div');
      urlRow.className = 'wsk-url-row';
      urlRow.style.display = 'none';
      const urlInput = document.createElement('input');
      urlInput.className = 'wsk-input';
      urlInput.type = 'text';
      urlInput.placeholder = '粘贴图片链接 https://…';
      urlInput.spellcheck = false;
      urlInput.setAttribute('aria-label', '图片链接');
      urlInput.autocomplete = 'off';
      const urlApply = makeBtn('应用');
      urlRow.append(urlInput, urlApply);
      root.appendChild(urlRow);

      const status = document.createElement('div');
      status.className = 'wsk-status';
      status.setAttribute('role', 'status');
      root.appendChild(status);

      let urlRowOpen = false;
      let busy = false;

      btnBuiltin.addEventListener('click', () => {
        setStatus('');
        store.set({ source: 'builtin' });
      });
      btnUpload.addEventListener('click', () => {
        setStatus('');
        fileInput.click();
      });
      fileInput.addEventListener('change', async () => {
        const f = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!f || busy) return;
        busy = true;
        btnUpload.disabled = true;
        setStatus('正在压缩并导入图片…', false);
        try {
          if (!await store.importFile(f)) return;
          setStatus('已应用本地上传图片（已保存在本机）', false);
        } catch (e) {
          setStatus((e && e.message) || '图片导入失败', true);
        } finally {
          busy = false;
          btnUpload.disabled = false;
        }
      });
      btnUrl.addEventListener('click', () => {
        urlRowOpen = !urlRowOpen;
        urlRow.style.display = urlRowOpen ? 'flex' : 'none';
        if (urlRowOpen) {
          if (!urlInput.value && store.get().url) urlInput.value = store.get().url;
          urlInput.focus();
        }
        setStatus('');
        renderDynamic();
      });
      async function submitUrl() {
        if (busy) return;
        const val = urlInput.value.trim();
        if (!val) { setStatus('请先输入图片链接', true); return; }
        busy = true;
        urlApply.disabled = true;
        setStatus('正在测试图片链接…', false);
        try {
          if (!await store.applyUrl(val)) return;
          setStatus('已应用链接壁纸', false);
        } catch (e) {
          setStatus((e && e.message) || '链接壁纸应用失败', true);
        } finally {
          busy = false;
          urlApply.disabled = false;
        }
      }
      urlApply.addEventListener('click', submitUrl);
      urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); submitUrl(); }
      });

      root.appendChild(sectionTitle('画面适配'));
      const fitRow = document.createElement('div');
      fitRow.className = 'wsk-fit-row';
      const seg = document.createElement('div');
      seg.className = 'wsk-seg';
      const fitBtns = [
        { v: 'cover', label: '铺满' },
        { v: 'contain', label: '完整' },
        { v: 'stretch', label: '拉伸' },
      ].map((d) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = d.label;
        b.addEventListener('click', () => store.set({ fit: d.v }));
        seg.appendChild(b);
        return { el: b, v: d.v };
      });
      const posWrap = document.createElement('div');
      posWrap.className = 'wsk-pos-wrap';
      const posLabel = document.createElement('span');
      posLabel.className = 'wsk-pos-label';
      posLabel.textContent = '焦点';
      const grid = document.createElement('div');
      grid.className = 'wsk-grid';
      const gridBtns = [];
      for (const py of [0, 50, 100]) {
        for (const px of [0, 50, 100]) {
          const b = document.createElement('button');
          b.type = 'button';
          b.title = '焦点 ' + ['上', '中', '下'][py / 50] + ['左', '中', '右'][px / 50];
          b.setAttribute('aria-label', b.title);
          b.addEventListener('click', () => store.set({ posX: px, posY: py }));
          grid.appendChild(b);
          gridBtns.push({ el: b, x: px, y: py });
        }
      }
      posWrap.append(posLabel, grid);
      fitRow.append(seg, posWrap);
      root.appendChild(fitRow);

      root.appendChild(sectionTitle('玻璃质感'));
      const sliderDefs = [
        { key: 'opacity', label: '玻璃不透明度', min: 0.15, max: 0.96, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
        { key: 'blur', label: '毛玻璃模糊', min: 0, max: 40, step: 1, fmt: (v) => `${Math.round(v)} px` },
        { key: 'saturate', label: '玻璃饱和度', min: 80, max: 180, step: 1, fmt: (v) => `${Math.round(v)}%` },
        { key: 'cardTint', label: '卡片底色浓度', min: 0, max: 0.4, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      ];
      const sliderRefs = sliderDefs.map((d) => {
        const wrap = document.createElement('div');
        wrap.className = 'ws-row';
        const label = document.createElement('div');
        label.className = 'ws-label';
        const name = document.createElement('span');
        name.textContent = d.label;
        const val = document.createElement('span');
        val.className = 'ws-val';
        label.append(name, val);
        const input = document.createElement('input');
        input.type = 'range';
        input.setAttribute('aria-label', d.label);
        input.min = String(d.min);
        input.max = String(d.max);
        input.step = String(d.step);
        input.value = String(store.get()[d.key]);
        val.textContent = d.fmt(store.get()[d.key]);
        input.addEventListener('input', () => {
          const v = Number(input.value);
          val.textContent = d.fmt(v);
          store.set({ [d.key]: v });
        });
        wrap.append(label, input);
        root.appendChild(wrap);
        return { d, input, val };
      });

      root.appendChild(sectionTitle('界面细节'));
      const toggleDefs = [
        { key: 'hairline', label: '玻璃边缘高光细描边' },
        { key: 'protect', label: '文字与输入框对比度保护' },
      ];
      const toggleRefs = toggleDefs.map((d) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'wsk-toggle-row';
        row.setAttribute('role', 'switch');
        const span = document.createElement('span');
        span.textContent = d.label;
        const sw = document.createElement('span');
        sw.className = 'wsk-switch';
        sw.setAttribute('aria-hidden', 'true');
        row.addEventListener('click', () => store.set({ [d.key]: !store.get()[d.key] }));
        row.append(span, sw);
        root.appendChild(row);
        return { key: d.key, row, sw };
      });

      const foot = document.createElement('div');
      foot.className = 'wsk-foot';
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'wsk-reset';
      resetBtn.textContent = '恢复全部默认';
      resetBtn.addEventListener('click', () => {
        urlRowOpen = false;
        urlRow.style.display = 'none';
        setStatus('');
        urlInput.value = '';
        store.reset();
      });
      const note = document.createElement('span');
      note.className = 'wsk-note';
      note.textContent = '自动保存于本机';
      foot.append(resetBtn, note);
      root.appendChild(foot);

      function setStatus(text, isErr) {
        status.textContent = text || '';
        status.dataset.error = isErr ? 'true' : 'false';
      }

      function makeBtn(text) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wsk-btn';
        b.textContent = text;
        return b;
      }

      function sectionTitle(text) {
        const el = document.createElement('div');
        el.className = 'wsk-sec';
        el.textContent = text;
        return el;
      }

      function renderDynamic() {
        const s = store.get();
        const url = store.effectiveUrl();
        preview.style.backgroundImage = cssUrl(url);
        preview.style.backgroundSize = s.fit === 'stretch' ? '100% 100%' : s.fit;
        preview.style.backgroundPosition = s.posX + '% ' + s.posY + '%';
        preview.style.backgroundRepeat = 'no-repeat';
        note.textContent = store.saved() ? '自动保存于本机' : '未保存，请检查浏览器存储';
        for (const { el, def } of presetBtns) {
          const match = Object.keys(def.v).every((k) => s[k] === def.v[k]);
          el.dataset.active = match ? 'true' : 'false';
        }
        btnBuiltin.dataset.active = s.source === 'builtin' ? 'true' : 'false';
        btnUpload.dataset.active = s.source === 'upload' ? 'true' : 'false';
        btnUrl.dataset.active = (s.source === 'url' || urlRowOpen) ? 'true' : 'false';
        const tagMap = { builtin: '当前：大肥鱼默认插画', upload: '当前：本地上传图片', url: '当前：自定义链接壁纸' };
        previewTag.textContent = store.warning() || (s.source !== 'builtin' && url === BUILTIN_WALLPAPER
          ? '正在载入壁纸…' : tagMap[s.source]);
        for (const { el, v } of fitBtns) el.dataset.active = s.fit === v ? 'true' : 'false';
        for (const { el, x, y } of gridBtns) el.dataset.active = (s.posX === x && s.posY === y) ? 'true' : 'false';
        for (const r of sliderRefs) {
          if (document.activeElement !== r.input) r.input.value = String(s[r.d.key]);
          r.val.textContent = r.d.fmt(s[r.d.key]);
        }
        for (const r of toggleRefs) {
          const on = Boolean(s[r.key]);
          r.sw.dataset.on = on ? 'true' : 'false';
          r.row.setAttribute('aria-checked', on ? 'true' : 'false');
        }
      }

      renderDynamic();
      const unsub = store.subscribe(renderDynamic);
      container.appendChild(root);
      return () => { unsub(); root.remove(); };
    }

    // DSH composes headline layers outside-in. Yield to dedicated custom titles.
    function mountGreeting(ctx) {
      if (typeof ctx.slots.entries !== 'function') return;
      const slot = 'conversation.hero.headline';
      const id = 'dsh-whale-skin-greeting';
      const known = new Set([id, 'account-greeting', 'claude-style-greeting']);
      const React = require('react');
      const chinese = () => /^zh(?:-|$)/i.test(document.documentElement.lang);
      const watchLanguage = notify => {
        const observer = new MutationObserver(notify);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        return () => observer.disconnect();
      };
      const sunrise = 'M2 17h20M7 21h10M6 17a6 6 0 0 1 12 0M12 3v4M3.5 8l2 2M20.5 8l-2 2';
      const sun = 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M19 19l-1.5-1.5M5 19l1.5-1.5M19 5l-1.5 1.5';
      const moon = 'M10 3a9 9 0 1 0 11 11A8 8 0 0 1 10 3ZM18 3v6M15 6h6';
      function Greeting({ children }) {
        const zh = React.useSyncExternalStore(watchLanguage, chinese);
        const [hour] = React.useState(() => new Date().getHours());
        if (!zh || ctx.slots.entries(slot).some(entry => !known.has(entry.options.id))) return children;
        const [text, d] = hour < 5 || hour >= 23 ? ['夜深了，慢慢来', moon]
          : hour < 11 ? ['早安，今天想做点什么？', sunrise]
          : hour < 14 ? ['午安，想聊点什么？', sun]
          : hour < 18 ? ['今天过得怎么样？', sun]
          : ['晚上好，今天过得怎么样？', moon];
        return React.createElement('span', { className: 'wsk-greeting' }, text,
          React.createElement('svg', {
            'aria-hidden': true, viewBox: '0 0 24 24', width: '0.56em', height: '0.56em',
            fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round',
          }, React.createElement('path', { d })));
      }
      return ctx.slots.inject(slot, () => ctx.slots.register({ name: slot, id, order: -20 }, Greeting));
    }

    function mountFloating(body, store, ctx) {
      const trigger = document.createElement('button');
      trigger.id = 'dsh-whale-skin-trigger';
      trigger.type = 'button';
      trigger.title = '背景皮肤';
      trigger.setAttribute('aria-label', '背景皮肤');
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', 'dsh-whale-skin-panel');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.innerHTML = "<svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2.5\" width=\"12\" height=\"11\" rx=\"2\"/><circle cx=\"5.5\" cy=\"6\" r=\"1\"/><path d=\"M2.5 11.5l3.2-3 2.4 2.1 2.6-2.6 2.8 3.5\"/></svg>";
      const glyph = trigger.querySelector('svg');
      glyph.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = '皮肤';
      trigger.appendChild(label);

      const panel = document.createElement('div');
      panel.id = 'dsh-whale-skin-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', '背景皮肤');
      panel.dataset.open = 'false';
      const usePopover = typeof panel.showPopover === 'function';
      if (usePopover) panel.setAttribute('popover', 'manual');
      const disposeInner = renderPanel(panel, store, {
        showHeader: true, onClose: () => setOpen(false, true),
      });
      body.appendChild(panel);

      function position() {
        if (panel.dataset.open !== 'true') return;
        const r = trigger.getBoundingClientRect();
        const top = Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 160));
        panel.style.top = Math.round(top) + 'px';
        panel.style.maxHeight = Math.max(0, window.innerHeight - top - 12) + 'px';
        const left = menu ? r.left : r.right - panel.offsetWidth;
        panel.style.left = Math.max(12, Math.min(left, window.innerWidth - panel.offsetWidth - 12)) + 'px';
      }

      function setOpen(open, restoreFocus = false) {
        if (open === (panel.dataset.open === 'true')) return;
        panel.dataset.open = trigger.dataset.active = String(open);
        trigger.setAttribute('aria-expanded', String(open));
        if (usePopover) {
          if (open) panel.showPopover();
          else if (panel.matches(':popover-open')) panel.hidePopover();
        }
        if (open) position();
        else if (restoreFocus) trigger.focus({ preventScroll: true });
      }

      // DSH Desktop renders App and Edit in an open shadow tree. A sibling
      // button inherits the caption's own layout, type, hover and no-drag rules.
      const seats = new Set();
      let disposed = false, menu = null;
      function menuKeys(e) {
        if (e.target === trigger && e.key === 'ArrowDown') {
          e.preventDefault();
          setOpen(true);
          panel.querySelector('.wsk-close')?.focus();
          return;
        }
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
        const items = [...menu.querySelectorAll(':scope > button[role="menuitem"]:enabled')];
        const i = items.indexOf(e.target);
        if (i < 0) return;
        const next = items[(i + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length];
        // The built-in menu's own arrow handler only knows about its two items.
        if (e.target !== trigger && next !== trigger) return;
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        e.target.tabIndex = -1;
        next.tabIndex = 0;
        next.focus({ preventScroll: true });
      }
      function leaveMenu() {
        if (!menu) return;
        menu.removeEventListener('keydown', menuKeys, true);
        if (trigger.tabIndex === 0) {
          const first = menu.querySelector('button[role="menuitem"]');
          if (first) first.tabIndex = 0;
        }
        menu = null;
      }
      function dock() {
        if (disposed) return;
        const host = body.querySelector(':scope > [data-windows-menu]');
        const bar = host?.shadowRoot?.querySelector('[role="menubar"]');
        const edit = bar?.querySelectorAll(':scope > button[role="menuitem"]')[1];
        const bounds = edit?.getBoundingClientRect();
        const showMenu = bounds?.width && edit !== trigger && !document.documentElement.hasAttribute('data-fullscreen') &&
          bounds.right + 64 < window.innerWidth - 144;
        const seat = [...seats].find(el => el.isConnected && !el.closest('[inert], [aria-hidden="true"]') &&
          el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
        const target = showMenu ? bar : seat || body;
        if (trigger.parentNode !== target) {
          leaveMenu();
          if (showMenu) {
            menu = bar;
            trigger.dataset.docked = 'menu';
            trigger.setAttribute('role', 'menuitem');
            trigger.tabIndex = -1;
            glyph.remove();
            edit.after(trigger);
            menu.addEventListener('keydown', menuKeys, true);
          } else {
            trigger.dataset.docked = String(!!seat);
            trigger.removeAttribute('role');
            trigger.tabIndex = 0;
            if (!glyph.isConnected) trigger.prepend(glyph);
            target.appendChild(trigger);
          }
        }
        position();
      }
      const observer = new ResizeObserver(dock);
      const captionChanges = new MutationObserver(records => {
        if (records.some(r => r.type === 'attributes' || [...r.addedNodes, ...r.removedNodes]
          .some(node => node.matches?.('[data-windows-menu]')))) dock();
      });
      captionChanges.observe(body, { childList: true });
      captionChanges.observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-fullscreen', 'data-windows-titlebar', 'lang'],
      });
      dock();
      const React = require('react');
      function HeaderSeat() {
        const ref = React.useRef(null);
        React.useLayoutEffect(() => {
          const el = ref.current;
          seats.add(el);
          observer.observe(el);
          dock();
          return () => { observer.unobserve(el); seats.delete(el); dock(); };
        }, []);
        return React.createElement('span', { className: 'wsk-header-seat', ref });
      }
      const slot = 'conversation.session.header.actions';
      const release = ctx.slots.inject(slot, () => ctx.slots.register({
        name: slot, id: 'dsh-whale-skin', order: 20,
      }, HeaderSeat));

      trigger.addEventListener('mousedown', e => { if (menu) e.preventDefault(); });
      trigger.addEventListener('click', e => {
        e.stopPropagation();
        setOpen(panel.dataset.open !== 'true');
        if (e.detail === 0 && panel.dataset.open === 'true') panel.querySelector('.wsk-close')?.focus();
      });
      const outside = e => {
        if (!e.composedPath().includes(trigger) && !e.composedPath().includes(panel)) setOpen(false);
      };
      const escape = e => {
        if (e.key === 'Escape' && panel.dataset.open === 'true') {
          e.stopPropagation();
          setOpen(false, true);
        }
      };
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('keydown', escape, true);
      window.addEventListener('resize', dock);
      return () => {
        disposed = true;
        captionChanges.disconnect();
        leaveMenu();
        observer.disconnect();
        if (typeof release === 'function') release();
        document.removeEventListener('pointerdown', outside, true);
        document.removeEventListener('keydown', escape, true);
        window.removeEventListener('resize', dock);
        disposeInner();
        trigger.remove();
        panel.remove();
      };
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const html = document.documentElement;
          const body = document.body;
          const hadWeWall = body.hasAttribute('data-we-wallpaper');

          html.setAttribute('data-dsh-whale-skin', '1');
          body.setAttribute('data-we-wallpaper', '');

          const styleEl = document.createElement('style');
          styleEl.setAttribute('data-dsh-whale-skin', '');
          let paint = 0;
          const store = createStore(() => {
            if (paint) return;
            paint = requestAnimationFrame(() => {
              paint = 0;
              styleEl.textContent = buildCss(store.get(), store.effectiveUrl());
            });
          });
          styleEl.textContent = buildCss(store.get(), store.effectiveUrl());
          document.head.appendChild(styleEl);

          const cleanupFloating = mountFloating(body, store, ctx);
          const releaseGreeting = mountGreeting(ctx);
          store.restoreWallpaper();

          return () => {
            if (paint) cancelAnimationFrame(paint);
            store.dispose();
            if (typeof releaseGreeting === 'function') releaseGreeting();
            cleanupFloating();
            styleEl.remove();
            html.removeAttribute('data-dsh-whale-skin');
            if (!hadWeWall) body.removeAttribute('data-we-wallpaper');
          };
        });
      },
    };
  },
});
