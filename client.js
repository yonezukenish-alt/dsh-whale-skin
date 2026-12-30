window.__ModuleLoader__.load({
  id: 'dsh-whale-skin',
  factory(require) {
    const SETTINGS_KEY = 'dsh-whale-skin:settings:v9';
    const PREVIOUS_KEYS = ['dsh-whale-skin:settings:v8', 'dsh-whale-skin:settings:v7', 'dsh-whale-skin:settings:v6'];
    const DB_NAME = 'dsh-whale-skin';
    const DB_STORE = 'kv';
    const DB_WALL_KEY = 'custom-wallpaper';
    const BUILTIN_WALLPAPER = new URL('/plugins/dsh-whale-skin/assets/background.webp', window.location.origin).href;

    const FONT_STACKS = {
      standard: '"Claude Style Inter", Inter, "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif',
      misans: '"Claude Style Inter", Inter, MiSans, "Noto Sans SC", "Microsoft YaHei UI", system-ui, sans-serif',
      yahei: '"Claude Style Inter", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
    };
    const fontStack = (key) => FONT_STACKS[key] || FONT_STACKS.standard;
    const TEXT_FONT = FONT_STACKS.standard;
    const CODE_FONT = '"JetBrains Mono", "Cascadia Code", Consolas, ui-monospace, "Noto Sans SC", monospace';
    const IMMERSIVE = {
      labelKey: 'presetImmerse',
      v: { opacity: 0.58, blur: 0, saturate: 118, contrast: 108, cardTint: 0.14, veilOpacity: 0.45, veilColor: '#101d31' },
    };
    const BLUE_MOOD = {
      labelKey: 'presetBlue',
      v: {
        opacity: 0.58, blur: 3, saturate: 126, contrast: 112, cardTint: 0.14, veilOpacity: 0.36, veilColor: '#0c1e42',
        composerOpacity: 0.62, composerBlur: 0, composerShadow: 0.42, composerColor: '#0d1d38',
      },
    };

    const DEFAULTS = {
      ...IMMERSIVE.v,
      globalWallpaper: true,
      artLayout: true,
      followVeil: true,
      followComposer: true,
      followSidebar: true,
      hairline: true,
      protect: true,
      fit: 'cover',
      posX: 100,
      posY: 50,
      source: 'builtin',
      url: '',
      composerOpacity: 0.62,
      composerBlur: 0,
      sidebarOpacity: 0.62,
      sidebarColor: '#0e1b30',
      composerEdge: 0.24,
      composerRadius: 14,
      composerShadow: 0.36,
      composerColor: '#0e1b30',
      fontPreset: 'standard',
      __tuned: 3,
    };

    const TINTS = {
      veilColor: { flag: 'followVeil' },
      composerColor: { flag: 'followComposer' },
      sidebarColor: { flag: 'followSidebar' },
    };

    const PRESETS = [
      IMMERSIVE,
      BLUE_MOOD,
      { labelKey: 'presetGlass', v: { opacity: 0.74, blur: 8, saturate: 125, contrast: 105, cardTint: 0.12, veilOpacity: 0.32, veilColor: '#1b2a41', composerOpacity: 0.5, composerBlur: 14, composerShadow: 0.32, composerColor: '#162946' } },
      { labelKey: 'presetMidnight', v: { opacity: 0.8, blur: 1, saturate: 120, contrast: 112, cardTint: 0.12, veilOpacity: 0.44, veilColor: '#070f1e', composerOpacity: 0.56, composerBlur: 4, composerShadow: 0.5, composerColor: '#0a1528' } },
      { labelKey: 'presetPaper', v: { opacity: 0.78, blur: 2, saturate: 106, contrast: 102, cardTint: 0.16, veilOpacity: 0.42, veilColor: '#2b4a73', composerOpacity: 0.76, composerBlur: 4, composerShadow: 0.2, composerColor: '#1b2d47' } },
      { labelKey: 'presetRead', v: { opacity: 0.9, blur: 2, saturate: 104, contrast: 100, cardTint: 0.14, veilOpacity: 0.56, veilColor: '#101d31', composerOpacity: 0.88, composerBlur: 0, composerShadow: 0.24, composerColor: '#101d31' } },
    ];

    const COMPOSER_PRESETS = [
      { labelKey: 'cpClear', v: { composerOpacity: 0.48, composerBlur: 0, composerShadow: 0.36, composerColor: '#101d31' } },
      { labelKey: 'cpMist', v: { composerOpacity: 0.6, composerBlur: 10, composerShadow: 0.38, composerColor: '#162946' } },
      { labelKey: 'cpBare', v: { composerOpacity: 0.26, composerBlur: 0, composerShadow: 0.48, composerColor: '#0b1524' } },
    ];

    const MESSAGES = {
      zh: {
        title: '璃光壁纸', subtitle: '壁纸与配色 · 明暗跟随 DSH', globalWallpaper: '在插件、设置等页面显示壁纸', follow: '跟随主题', customTint: '自选色', artLayout: '宽屏时加宽输入框', closeTitle: '收起',
        presetImmerse: '原画通透', presetBlue: '朦胧蓝调', presetGlass: '毛玻璃拟态', presetMidnight: '暗夜沉浸', presetPaper: '奶油纸感', presetRead: '清晰阅读',
        secWallpaper: '壁纸', secFit: '画面适配', secComposer: '聊天输入框', secWallTone: '壁纸色调与质感', secWallFeel: '壁纸质感（遮罩与色彩）', secDetails: '界面细节',
        tabWall: '壁纸', tabSurface: '质感', tabText: '阅读', secSidebar: '左侧边栏', sidebarColorLabel: '侧边栏色调', secStyle: '风格预设',
        srcBuiltin: '默认插画', srcUpload: '本地上传', srcUrl: '图片链接',
        urlPlaceholder: '粘贴图片链接 https://…', urlAria: '图片链接', apply: '应用',
        stCompressing: '正在压缩并导入图片…', stUploadOk: '已应用本地上传图片（已保存在本机）',
        stTesting: '正在测试图片链接…', stUrlOk: '已应用链接壁纸', stNeedUrl: '请先输入图片链接',
        stSaved: '自动保存于本机', stUnsaved: '未保存，请检查浏览器存储',
        tagBuiltin: '当前：默认插画', tagUpload: '当前：本地上传图片', tagUrl: '当前：自定义链接壁纸', tagLoading: '正在载入壁纸…',
        warnFallback: '壁纸加载失败，已临时显示默认插画。',
        fitCover: '铺满', fitContain: '完整', fitStretch: '拉伸', posLabel: '画面焦点',
        cpClear: '清透原色', cpMist: '柔和薄雾', cpBare: '极薄透底',
        composerColorLabel: '输入框底色', veilColorLabel: '遮罩色调', offText: '关闭',
        slComposerOpacity: '输入框底色浓度', slComposerBlur: '输入框模糊（0 = 无磨砂）', slComposerEdge: '输入框描边亮度',
        slComposerRadius: '输入框圆角', slComposerShadow: '输入框投影强度', slVeilOpacity: '壁纸遮罩浓度（越低越通透）', slSidebarTint: '侧边栏衬底',
        slBlur: '壁纸模糊', slSaturate: '壁纸饱和度', slContrast: '壁纸对比度', slOpacity: '卡片不透明度', slCardTint: '卡片底色浓度',
        hairlineLabel: '玻璃边缘高光细描边', protectLabel: '文字与输入框对比度保护',
        fontLabel: '界面字体', fontStandard: '现代标准', fontMiSans: 'MiSans', fontYaHei: '微软雅黑',
        reset: '恢复全部默认', triggerLabel: '皮肤', triggerTitle: '背景皮肤',
        errTimeout: '图片加载超时', errCancelled: '已取消更换壁纸', errNotImage: '链接不是有效图片', errLoadImg: '无法加载这张图片',
        errPickImage: '请选择图片文件', errTooBig: '请选择不超过 32 MB 的图片', errDecode: '无法解析该图片',
        errBadSize: '图片尺寸无效', errCompress: '图片压缩失败', errBadUrl: '请输入有效的 HTTP(S) 图片链接，请勿包含登录信息',
        errImport: '图片导入失败', errApply: '链接壁纸应用失败',
      },
      en: {
        title: 'Wallpaper & Skin', subtitle: 'Colors follow the DSH theme', globalWallpaper: 'Show wallpaper on other pages', follow: 'Theme', customTint: 'Custom', artLayout: 'Widen composer on wide screens', closeTitle: 'Close',
        presetImmerse: 'Vivid', presetBlue: 'Blue Mood', presetGlass: 'Frosted', presetMidnight: 'Midnight', presetPaper: 'Soft Paper', presetRead: 'Reading',
        secWallpaper: 'Wallpaper', secFit: 'Fit & focus', secComposer: 'Composer', secWallTone: 'Wallpaper tone & cards', secWallFeel: 'Wallpaper texture & color', secDetails: 'Details',
        tabWall: 'Wallpaper', tabSurface: 'Surfaces', tabText: 'Reading', secSidebar: 'Sidebar', sidebarColorLabel: 'Sidebar tint', secStyle: 'Style presets',
        srcBuiltin: 'Built-in', srcUpload: 'Upload', srcUrl: 'Image URL',
        urlPlaceholder: 'Paste image URL https://…', urlAria: 'Image URL', apply: 'Apply',
        stCompressing: 'Compressing and importing image…', stUploadOk: 'Uploaded image applied (saved on this device)',
        stTesting: 'Checking image URL…', stUrlOk: 'URL wallpaper applied', stNeedUrl: 'Enter an image URL first',
        stSaved: 'Saved automatically on this device', stUnsaved: 'Not saved; check browser storage',
        tagBuiltin: 'Built-in watercolor wallpaper', tagUpload: 'Uploaded image', tagUrl: 'Custom URL wallpaper', tagLoading: 'Loading wallpaper…',
        warnFallback: 'Wallpaper failed to load; showing built-in art temporarily.',
        fitCover: 'Fill', fitContain: 'Fit', fitStretch: 'Stretch', posLabel: 'Focus',
        cpClear: 'Clear', cpMist: 'Mist', cpBare: 'Minimal',
        composerColorLabel: 'Composer tint', veilColorLabel: 'Veil tint', offText: 'Off',
        slComposerOpacity: 'Composer fill opacity', slComposerBlur: 'Composer blur (0 = none)', slComposerEdge: 'Composer rim brightness',
        slComposerRadius: 'Composer corner radius', slComposerShadow: 'Composer shadow', slVeilOpacity: 'Wallpaper veil (lower = clearer)', slSidebarTint: 'Sidebar tint',
        slBlur: 'Wallpaper blur', slSaturate: 'Wallpaper saturation', slContrast: 'Wallpaper contrast', slOpacity: 'Card opacity', slCardTint: 'Card tint density',
        hairlineLabel: 'Glass rim highlight', protectLabel: 'Text and composer contrast guard',
        fontLabel: 'Interface font', fontStandard: 'Modern', fontMiSans: 'MiSans', fontYaHei: 'YaHei',
        reset: 'Reset to defaults', triggerLabel: 'Skin', triggerTitle: 'Wallpaper & Skin',
        errTimeout: 'Image load timed out', errCancelled: 'Wallpaper change cancelled', errNotImage: 'URL is not a valid image', errLoadImg: 'Could not load this image',
        errPickImage: 'Please choose an image file', errTooBig: 'Please choose an image under 32 MB', errDecode: 'Could not decode this image',
        errBadSize: 'Invalid image dimensions', errCompress: 'Image compression failed', errBadUrl: 'Enter a valid HTTP(S) image URL without credentials',
        errImport: 'Image import failed', errApply: 'Could not apply URL wallpaper',
      },
    };

    function currentLang() {
      return /^zh(?:-|$)/i.test(document.documentElement.lang || '') ? 'zh' : 'en';
    }

    function t(key) {
      const lang = currentLang();
      return (MESSAGES[lang] && MESSAGES[lang][key]) || MESSAGES.zh[key] || key;
    }

    function clamp(v, min, max, fallback) {
      const n = Number(v);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
    }

    function imageUrl(value) {
      if (typeof value !== 'string' || value.length > 2048 || /[\u0000-\u001f\u007f]/.test(value)) return '';
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 2048) return '';
        const host = url.hostname.replace(/^\[|\]$/g, '');
        if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(host) || host === '0.0.0.0' || host === '0') return '';
        return url.href;
      } catch { return ''; }
    }

    function sanitize(raw) {
      const s = Object.assign({}, DEFAULTS, raw || {});
      s.opacity = clamp(s.opacity, 0.15, 0.96, DEFAULTS.opacity);
      s.blur = clamp(s.blur, 0, 40, DEFAULTS.blur);
      s.saturate = clamp(s.saturate, 80, 180, DEFAULTS.saturate);
      s.contrast = clamp(s.contrast, 80, 140, DEFAULTS.contrast);
      s.cardTint = clamp(s.cardTint, 0, 0.4, DEFAULTS.cardTint);
      s.composerOpacity = clamp(s.composerOpacity, 0, 0.95, DEFAULTS.composerOpacity);
      s.composerBlur = clamp(s.composerBlur, 0, 40, DEFAULTS.composerBlur);
      s.sidebarOpacity = clamp(s.sidebarOpacity, 0, 0.8, DEFAULTS.sidebarOpacity);
      s.__tuned = Number(s.__tuned) >= 2 ? Number(s.__tuned) : 2;
      s.composerEdge = clamp(s.composerEdge, 0, 0.8, DEFAULTS.composerEdge);
      s.composerRadius = clamp(s.composerRadius, 0, 28, DEFAULTS.composerRadius);
      s.composerShadow = clamp(s.composerShadow, 0, 0.85, DEFAULTS.composerShadow);
      s.composerColor = typeof s.composerColor === 'string' && /^#[0-9a-f]{6}$/i.test(s.composerColor)
        ? s.composerColor.toLowerCase() : DEFAULTS.composerColor;
      s.sidebarColor = typeof s.sidebarColor === 'string' && /^#[0-9a-f]{6}$/i.test(s.sidebarColor)
        ? s.sidebarColor.toLowerCase() : DEFAULTS.sidebarColor;
      s.veilOpacity = clamp(s.veilOpacity, 0, 0.85, DEFAULTS.veilOpacity);
      s.veilColor = typeof s.veilColor === 'string' && /^#[0-9a-f]{6}$/i.test(s.veilColor)
        ? s.veilColor.toLowerCase() : DEFAULTS.veilColor;
      // Preserve custom tints saved before per-surface theme controls existed.
      for (const [prop, { flag }] of Object.entries(TINTS)) {
        s[flag] = typeof raw?.[flag] === 'boolean' ? raw[flag] : s[prop] === DEFAULTS[prop];
      }
      s.fit = ['cover', 'contain', 'stretch'].includes(s.fit) ? s.fit : DEFAULTS.fit;
      s.fontPreset = Object.prototype.hasOwnProperty.call(FONT_STACKS, s.fontPreset) ? s.fontPreset : DEFAULTS.fontPreset;
      s.posX = clamp(s.posX, 0, 100, DEFAULTS.posX);
      s.posY = clamp(s.posY, 0, 100, DEFAULTS.posY);
      s.hairline = s.hairline !== false;
      s.protect = s.protect !== false;
      s.globalWallpaper = s.globalWallpaper !== false;
      s.artLayout = s.artLayout !== false;
      s.source = ['builtin', 'upload', 'url'].includes(s.source) ? s.source : 'builtin';
      s.url = imageUrl(s.url);
      if (s.source === 'url' && !s.url) s.source = 'builtin';
      return s;
    }

    function loadSettings() {
      try {
        const cur = localStorage.getItem(SETTINGS_KEY);
        if (cur) {
          const raw = JSON.parse(cur);
          if (raw && raw.__tuned !== 3) Object.assign(raw, { veilOpacity: 0.45, composerOpacity: 0.62, composerColor: '#0e1b30', sidebarOpacity: 0.62, sidebarColor: '#0e1b30', __tuned: 3 });
          return sanitize(raw);
        }
        // Keep the existing wallpaper and crop, with fresh appearance defaults.
        for (const key of PREVIOUS_KEYS) {
          const previous = localStorage.getItem(key);
          if (previous) {
            const { source, url, fit, posX, posY } = sanitize(JSON.parse(previous));
            return { ...DEFAULTS, ...BLUE_MOOD.v, source, url, fit, posX, posY };
          }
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

    function panelCss(p, prefix) {
      const scope = (sel) => `${prefix} ${sel}`;
      const many = (...sels) => sels.map((sel) => scope(sel)).join(', ');
      return `
${scope('.wsk-body')} { padding: 0 10px 16px; font-family: var(--dsw-font-family, ${TEXT_FONT}) !important; color: ${p.ink} !important; font-size: 12.5px; line-height: 1.5; }
${scope('.wsk-toolbar')} { background: var(--wsk-panel); position: sticky; top: 0; z-index: 2; padding: 16px 0 14px; }
${scope('.wsk-head')} { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
${scope('.wsk-head::before')} { content: ""; width: 36px; height: 36px; flex: none; margin-right: 10px; background: url("/plugins/dsh-whale-skin/assets/icon-180.png") center/contain no-repeat; }
${scope('.wsk-head > div')} { flex: 1; }
${scope('.wsk-title')} { font-family: var(--dsw-font-family, ${TEXT_FONT}) !important; font-size: 15px; font-weight: 600; letter-spacing: -0.01em; color: ${p.ink} !important; }
${scope('.wsk-subtitle')} { font-size: 11.5px; color: ${p.sub} !important; margin-top: 3px; }
${scope('.wsk-close')} { width: 28px; height: 28px; border: 0; border-radius: 7px; background: transparent !important; color: ${p.sub} !important; cursor: pointer; font-size: 17px; padding: 0; line-height: 1; display: inline-flex; align-items: center; justify-content: center; font-family: var(--dsw-font-family, ${TEXT_FONT}) !important; transition: background-color .15s ease, color .15s ease; }
${scope('.wsk-close:hover')} { color: ${p.accent} !important; background: ${p.btnBg} !important; }
${scope('.wsk-tabpage')} { display: flex; flex-direction: column; gap: 18px; }
${scope('.wsk-section')} { display: flex; flex-direction: column; gap: 10px; }
${scope('.wsk-stack')} { display: flex; flex-direction: column; gap: 10px; }
${scope('.wsk-group')} { display: flex; flex-direction: column; padding: 0 12px; border: 1px solid ${p.border}; border-radius: 12px; background: color-mix(in srgb, ${p.ink} 3.5%, transparent); }
${scope('.wsk-presets')} { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
${scope('.wsk-btn')} {
  display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  min-height: 32px; padding: 6px 4px; border-radius: 8px; white-space: normal; overflow-wrap: anywhere;
  border: 1px solid ${p.border} !important;
  background: ${p.btnBg} !important; color: ${p.ink} !important;
  cursor: pointer; font-family: var(--dsw-font-family, ${TEXT_FONT}) !important; font-size: 12px; font-weight: 500; line-height: 1.2;
  transition: border-color .15s ease, color .15s ease, background-color .15s ease;
}
${scope('.wsk-btn:hover')} { border-color: ${p.accent} !important; color: ${p.accent} !important; background: color-mix(in srgb, ${p.accent} 8%, ${p.btnBg}) !important; }
${scope('.wsk-btn[data-active="true"]')} { border-color: ${p.accent} !important; color: ${p.accent} !important; background: ${p.activeBg} !important; }
${scope('.wsk-btn:disabled')} { opacity: .55; cursor: default; }
${many('.wsk-btn:focus-visible', '.wsk-close:focus-visible', '.wsk-seg button:focus-visible', '.wsk-grid button:focus-visible', '.wsk-toggle-row:focus-visible', '.wsk-reset:focus-visible', '.wsk-swatch:focus-within')} { outline: 2px solid ${p.accent}; outline-offset: 1px; }
${scope('.wsk-sec')} { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 12px; font-weight: 600; letter-spacing: .02em; line-height: 18px; color: ${p.sub} !important; }
${scope('.wsk-sec::after')} { content: ""; flex: 1; height: .5px; background: ${p.border}; }
${scope('.wsk-preview')} { height: 108px; border-radius: 10px; border: 1px solid ${p.border} !important; background-size: cover; background-position: center; position: relative; overflow: hidden; }
${scope('.wsk-preview-tag')} { position: absolute; left: 8px; bottom: 8px; font-size: 11px; line-height: 1.35; padding: 3px 8px; border-radius: 6px; background: var(--wsk-panel) !important; color: ${p.ink} !important; }
${scope('.wsk-src-btns')} { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
${scope('.wsk-url-row')} { display: flex; gap: 8px; }
${scope('.wsk-input')} {
  box-sizing: border-box; flex: 1; min-width: 0; height: 32px; padding: 0 10px; border-radius: 8px;
  border: 1px solid ${p.border} !important; background: ${p.inputBg} !important;
  color: ${p.ink} !important; font-family: var(--dsw-font-family, ${TEXT_FONT}) !important; font-size: 12.5px; outline: none;
  transition: border-color .15s ease, box-shadow .15s ease;
}
${scope('.wsk-input:focus')} { border-color: ${p.accent} !important; box-shadow: 0 0 0 3px color-mix(in srgb, ${p.accent} 16%, transparent); }
${scope('.wsk-input::placeholder')} { color: color-mix(in srgb, ${p.sub} 75%, transparent); }
${scope('.wsk-status')} { font-size: 11.5px; color: ${p.sub} !important; line-height: 1.45; }
${scope('.wsk-status[data-error="true"]')} { color: var(--dsw-alias-state-error-primary, ${p.ink}) !important; }
${scope('.wsk-status:empty')} { display: none; }
${scope('.wsk-fit-row')} { display: flex; flex-direction: column; align-items: stretch; gap: 10px; }
${scope('.wsk-seg')} { display: inline-flex; align-items: center; width: 100%; box-sizing: border-box; padding: 3px; border-radius: 9px; background: ${p.segBg} !important; gap: 2px; }
${scope('.wsk-seg button')} { flex: 1; min-width: 0; height: 28px; padding: 0 8px; white-space: nowrap; border: 0; border-radius: 6px; background: transparent !important; color: ${p.sub} !important; font-family: var(--dsw-font-family, ${TEXT_FONT}) !important; font-size: 12px; font-weight: 500; cursor: pointer; transition: background-color .15s ease, color .15s ease; }
${scope('.wsk-seg button:hover')} { color: ${p.ink} !important; }
${scope('.wsk-seg button[data-active="true"]')} { background: ${p.segActiveBg} !important; color: ${p.ink} !important; font-weight: 500; box-shadow: 0 1px 3px rgba(0,0,0,0.24); }
${scope('.wsk-seg.wsk-tabs')} { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; }
${scope('.wsk-seg.wsk-tabs button')} { display: inline-flex; align-items: center; justify-content: center; height: 30px !important; font-size: 12px !important; padding: 0 6px; min-width: 0; white-space: nowrap; }
${scope('.wsk-pos-wrap')} { display: flex; align-items: center; justify-content: space-between; padding: 0 2px; }
${scope('.wsk-pos-label')} { font-size: 12px; color: ${p.ink} !important; }
${scope('.wsk-grid')} { display: grid; grid-template-columns: repeat(3, 14px); grid-template-rows: repeat(3, 14px); gap: 4px; padding: 5px; border-radius: 8px; background: ${p.segBg} !important; }
${scope('.wsk-grid button')} { padding: 0; border: 0; border-radius: 3px; background: ${p.gridDot} !important; cursor: pointer; }
${scope('.wsk-grid button[data-active="true"]')} { background: ${p.accent} !important; }
${scope('.ws-row')} { box-sizing: border-box; margin: 0; padding: 9px 0; min-height: 56px; border-bottom: .5px solid ${p.border}; }
${scope('.wsk-group > :last-child')} { border-bottom: 0 !important; }
${scope('.ws-label')} { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 6px; font-size: 12.5px; line-height: 18px; }
${scope('.ws-label span')} { color: ${p.ink} !important; }
${scope('.ws-label .ws-val')} { color: ${p.sub} !important; font-variant-numeric: tabular-nums; font-size: 12px; }
${scope('input[type="range"]')} { -webkit-appearance: none; appearance: none; width: 100%; margin: 0; cursor: pointer; height: 20px; background: transparent !important; display: block; }
${scope('input[type="range"]::-webkit-slider-runnable-track')} { height: 4px; border-radius: 999px; background: linear-gradient(to right, ${p.accent} 0 var(--wsk-fill, 50%), color-mix(in srgb, ${p.ink} 14%, transparent) var(--wsk-fill, 50%) 100%); }
${scope('input[type="range"]::-webkit-slider-thumb')} { -webkit-appearance: none; appearance: none; width: 15px; height: 15px; margin-top: -5.5px; border-radius: 50%; background: var(--wsk-raised) !important; border: 2px solid ${p.accent} !important; box-shadow: 0 1px 3px rgba(0,0,0,0.32); transition: box-shadow .15s ease; }
${scope('input[type="range"]:hover::-webkit-slider-thumb')} { box-shadow: 0 0 0 4px color-mix(in srgb, ${p.accent} 20%, transparent), 0 1px 3px rgba(0,0,0,0.32); }
${scope('input[type="range"]:focus-visible')} { outline: none; }
${scope('input[type="range"]:focus-visible::-webkit-slider-thumb')} { box-shadow: 0 0 0 4px color-mix(in srgb, ${p.accent} 30%, transparent); }
${scope('.wsk-color-row')} { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
${scope('.wsk-color-row .wsk-follow')} { margin-inline-start: auto; font-size: 11.5px; padding: 4px 7px; }
${scope('.wsk-color-row > span')} { font-size: 12.5px; color: ${p.ink} !important; }
${scope('.wsk-swatch')} { display: inline-flex; align-items: center; gap: 8px; padding: 4px 10px 4px 5px; border-radius: 8px; border: 1px solid ${p.border}; background: ${p.inputBg} !important; cursor: pointer; transition: border-color .15s ease; }
${scope('.wsk-swatch:hover')} { border-color: ${p.accent}; }
${scope('.wsk-swatch input[type="color"]')} { -webkit-appearance: none; appearance: none; width: 20px; height: 20px; padding: 0; border: 0; border-radius: 5px; overflow: hidden; background: transparent !important; cursor: pointer; display: block; }
${scope('.wsk-swatch input[type="color"]::-webkit-color-swatch-wrapper')} { padding: 0; }
${scope('.wsk-swatch input[type="color"]::-webkit-color-swatch')} { border: none; border-radius: 4px; }
${scope('.wsk-hex')} { font-size: 11.5px; color: ${p.sub} !important; font-variant-numeric: tabular-nums; letter-spacing: .02em; }
${scope('.wsk-toggle-row')} { box-sizing: border-box; width: 100%; min-height: 54px; margin: 0; border: 0; border-bottom: .5px solid ${p.border}; background: transparent !important; font: inherit; display: flex; align-items: center; justify-content: space-between; padding: 11px 0; line-height: 18px; font-size: 12.5px; cursor: pointer; gap: 10px; text-align: left; }
${scope('.wsk-toggle-row > span')} { color: ${p.ink} !important; }
${scope('.wsk-toggle-row:hover > span')} { color: ${p.accent} !important; }
${scope('.wsk-switch')} { position: relative; width: 32px; height: 19px; border-radius: 999px; flex-shrink: 0; background: ${p.switchOff} !important; border: 0; padding: 0; cursor: pointer; transition: background .15s ease; }
${scope('.wsk-switch::after')} { content: ""; position: absolute; top: 2px; left: 2px; width: 15px; height: 15px; border-radius: 50%; background: var(--wsk-raised) !important; box-shadow: 0 1px 3px rgba(0,0,0,0.3); transition: transform .15s ease; }
${scope('.wsk-switch[data-on="true"]')} { background: ${p.accent} !important; }
${scope('.wsk-switch[data-on="true"]::after')} { transform: translateX(13px); }
${scope('.wsk-foot')} { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 20px; padding-top: 12px; border-top: .5px solid ${p.border}; }
${scope('.wsk-reset')} { border: 0; background: transparent !important; color: ${p.sub} !important; cursor: pointer; font-size: 12px; padding: 4px 0; font-family: var(--dsw-font-family, ${TEXT_FONT}) !important; transition: color .15s ease; }
${scope('.wsk-reset:hover')} { color: ${p.accent} !important; }
${scope('.wsk-note')} { font-size: 11px; color: ${p.sub} !important; opacity: 0.9; }
`;
    }

    // A body:has(...) ancestor in every chat rule invalidates the transcript on
    // editor DOM changes. Track one live panel and only search newly mounted trees.
    const PANEL_FLAG = 'data-dsh-whale-panel';
    function watchGlobalPanel(html, body) {
      const selector = '[data-global-panel]';
      let panel = body.querySelector(selector);
      html.toggleAttribute(PANEL_FLAG, !!panel);
      const observer = new MutationObserver(records => {
        if (panel) {
          if (panel.hasAttribute('data-global-panel') && body.contains(panel)) return;
          // A second panel may already be mounted behind the one that closed.
          panel = body.querySelector(selector);
          if (!panel) html.removeAttribute(PANEL_FLAG);
          return;
        }
        for (const record of records) {
          const added = record.type === 'attributes' ? [record.target] : record.addedNodes;
          for (const node of added) {
            if (node.nodeType !== 1) continue;
            const match = node.matches(selector) ? node : node.firstElementChild && node.querySelector(selector);
            if (!match || !body.contains(match)) continue;
            panel = match;
            html.setAttribute(PANEL_FLAG, '');
            return;
          }
        }
      });
      observer.observe(body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-global-panel'] });
      return () => {
        observer.disconnect();
        html.removeAttribute(PANEL_FLAG);
      };
    }

    function buildCss(s, wallUrl) {
      const H = 'html:root[data-dsh-whale-skin="1"]';
      const HD = 'html[data-dsh-whale-skin="1"][data-dsh-whale-dark][data-dsh-whale-dark]';
      const BD = 'body[data-we-wallpaper][data-we-wallpaper][data-we-wallpaper]';
      // Share the fixed layers and window chrome, keeping conversation rules out of other pages.
      const ALL = `${H} ${BD}`;
      const CHAT = `:not([${PANEL_FLAG}])`;
      const PBD = `${H}${CHAT} ${BD}`;
      const GLOBAL = `${H}[${PANEL_FLAG}] ${BD}`;
      const scope = s.globalWallpaper ? '' : CHAT;
      const WALL = s.globalWallpaper ? ALL : PBD;
      const DARK = `${HD}${scope} ${BD}`;
      const page = `${ALL} [data-global-panel]`;
      const emptyState = `${page} [data-plugin-panel] [data-empty] > :has(> [data-plugin-empty-artwork])`;
      const wideScreen = '(min-width: 1120px) and (min-height: 600px) and (min-aspect-ratio: 3/2)';
      const column = (slot, name) => `:is([data-slot="${slot}-column"], [data-dsh-claude-part~="${slot}-column"], [data-dsh-claude-holds~="${slot}-column"], [class$="_${name}Col"], [class*="_${name}Col "])`;
      const sidebar = column('sidebar', 'sidebar');
      const center = column('center', 'center');
      const frame = `:is([data-dsh-claude-part~="layout-frame"], [class$="_frame"]:has(> ${center}), [class*="_frame "]:has(> ${center}))`;
      const right = column('rightbar', 'rightbar');
      const veilGradient = 'color-mix(in srgb, var(--wsk-light-veil) var(--wsk-veil-alpha, 45%), transparent)';
      const darkVeilGradient = 'color-mix(in srgb, var(--wsk-veil-tint) var(--wsk-dark-veil-alpha, 45%), transparent)';
      const wallFilter = 'blur(var(--wsk-wall-blur, 0px)) saturate(var(--wsk-wall-saturate, 1.18)) contrast(var(--wsk-wall-contrast, 1.08))';
      const art = wallUrl === BUILTIN_WALLPAPER;
      const offsetArt = s.artLayout && art && s.fit === 'cover' && s.posX === 100 && s.posY === 50;
      const lightWallFilter = art ? wallFilter + ' brightness(.96)' : wallFilter;
      const darkWallFilter = wallFilter + ' brightness(var(--wsk-dark-bright, 0.7))';
      const composerAlpha = 'var(--wsk-composer-alpha)';
      const composerBlurCss = 'var(--wsk-composer-blur-fx, none)';
      const textFont = fontStack(s.fontPreset);
      const composerFill = `color-mix(in srgb, var(--wsk-input-fill) ${composerAlpha}, transparent)`;
      const railFill = 'color-mix(in srgb, var(--wsk-rail-fill) var(--wsk-sidebar-alpha), transparent)';
      const edge = s.protect ? '0 1px 1px var(--wsk-edge)' : 'none';

      const SHELL = [
        center, right,
        '[data-pane="sidebar"]', '[data-slot="sidebar"]', '[data-dsh-claude-part~="sidebar-root"]',
        'span[style*="--dsw-specific-sidebar-fill"]', '[data-rightbar-col]',
        '.dshDesktopSidebarSurface',
        '[data-windows-menu]', '[data-slot="top-strip"]', '[class$="_topStrip"]', '[class*="_topStrip "]',
      ].join(', ');
      const COLS = [
        '[data-phase]:has(> [data-conversation-content])', '[data-conversation-content]',
        '[data-pane="conversation"]', '[data-dsh-claude-holds~="conversation-scroll"]',
        '[data-composer-seat]', '[class$="_composerSeat"]', '[class*="_composerSeat "]',
        '[class$="_inputArea"]', '[class*="_inputArea "]',
        '[class$="_composerArea"]', '[class*="_composerArea "]', '[class$="_composerWrap"]', '[class*="_composerWrap "]',
        '[class$="_bottomArea"]', '[class*="_bottomArea "]', '[class$="_footerBar"]', '[class*="_footerBar "]',
        '[class$="_taskDock"]', '[class*="_taskDock "]', '[data-chat-running]', '[data-chat-running] > div',
        '[data-conversation-header-leading]',
        '[data-slot="conversation-header"]', '[data-slot="hero-header"]'
      ].join(', ');

      const PSEUDO = [
        '[data-composer-seat]::before', '[data-composer-seat]::after',
        '[class$="_composerSeat"]::before', '[class*="_composerSeat "]::before', '[class*="_composerSeat "]::after',
        '[data-phase="active"] [data-composer-seat]::before',
        '[data-phase="active"] [data-composer-seat]::after',
        '[data-content-phase="active"] [data-composer-seat]::after',
        '[data-dsh-claude-transcript] [data-composer-seat]::before',
        '[data-dsh-claude-transcript] [data-composer-seat]::after',
      ].map((sel) => `${PBD} ${sel}`).join(',');

      // Read the live palette on body, where ThemePresenter publishes it.
      const panel = {
        ink: 'var(--wsk-ink)', sub: 'var(--wsk-sub)', accent: 'var(--wsk-accent)',
        border: 'var(--wsk-line)', btnBg: 'var(--wsk-btn)', activeBg: 'var(--wsk-active)',
        inputBg: 'var(--wsk-base)', segBg: 'var(--wsk-track)', segActiveBg: 'var(--wsk-raised)',
        gridDot: 'color-mix(in srgb, var(--wsk-ink) 26%, transparent)',
        switchOff: 'color-mix(in srgb, var(--wsk-ink) 30%, transparent)',
      };
      return `
${H}${scope} { background: Canvas !important; }
${WALL}, ${WALL} #root, ${WALL} > [data-windows-menu] {
  background: transparent !important;
  box-shadow: none !important;
}

${ALL} {
  --dsw-font-family: ${textFont} !important;
  --dsw-font-family-brand: ${textFont} !important;
  --dsh-font-family-text: ${textFont} !important;
  --dsh-font-family-text-default: ${textFont} !important;
  --dsh-claude-font-ui: ${textFont} !important;
  --dsh-claude-font-serif: ${textFont} !important;
  --dsh-claude-font-prose: ${textFont} !important;
  --dsh-claude-font-brand: ${textFont} !important;
  --dsh-claude-input-font-family: ${textFont} !important;
  --ds-font-family-code: ${CODE_FONT} !important;
  --dsh-font-family-code: ${CODE_FONT} !important;
  --dsh-font-family-code-default: ${CODE_FONT} !important;
  --dsh-claude-font-code: ${CODE_FONT} !important;
  --dsh-claude-mono-font: ${CODE_FONT} !important;
  --dsw-font-markdown-code-font-family: ${CODE_FONT} !important;
  --dsw-font-markdown-code-block-font-family: ${CODE_FONT} !important;
  --dsw-font-markdown-code-block-small-font-family: ${CODE_FONT} !important;
  --wsk-base: var(--dsw-alias-bg-base, Canvas);
  --wsk-art-ink: color-mix(in srgb, var(--wsk-ink) 76%, #435e94);
  --wsk-raised: var(--dsw-alias-bg-layer-1, var(--wsk-base));
  --wsk-rail: var(--dsw-specific-sidebar-fill, color-mix(in srgb, var(--wsk-base) 96%, CanvasText));
  --wsk-ink: var(--dsw-alias-label-primary, CanvasText);
  --wsk-sub: var(--dsw-alias-label-secondary, color-mix(in srgb, var(--wsk-ink) 78%, var(--wsk-base)));
  --wsk-accent: color-mix(in srgb, var(--dsw-alias-link, var(--dsw-alias-brand-primary, LinkText)) 82%, var(--wsk-ink));
  --wsk-line: var(--dsw-alias-border-l3, color-mix(in srgb, var(--wsk-ink) 14%, transparent));
  --wsk-edge: color-mix(in srgb, var(--wsk-base) 94%, transparent);
  --wsk-veil-tint: color-mix(in srgb, var(--wsk-base) var(--wsk-follow-veil), var(--wsk-paper));
  --wsk-composer-tint: color-mix(in srgb, var(--wsk-raised) var(--wsk-follow-composer), var(--wsk-composer-color));
  --wsk-sidebar-tint: color-mix(in srgb, var(--wsk-rail) var(--wsk-follow-sidebar), var(--wsk-sidebar-color));
}

/* Keep page chrome legible without tinting menus, forms or detail cards. */
${s.globalWallpaper ? `
${page} {
  /* Compensate for a low veil without applying another filter to scrolling content. */
  --wsk-page-alpha: clamp(${s.protect ? 'max(36%, calc(78% - var(--wsk-veil-alpha)))' : '0%'}, calc(var(--wsk-card) - 32%), 78%);
  background: color-mix(in srgb, var(--wsk-base) var(--wsk-page-alpha), transparent) !important;
  --dsw-specific-sidebar-fill: var(--wsk-rail) !important;
  --dsw-alias-label-secondary: color-mix(in srgb, var(--wsk-ink) 48%, var(--wsk-sub)) !important;
  --dsw-alias-label-tertiary: color-mix(in srgb, var(--wsk-ink) 26%, var(--wsk-sub)) !important;
  --dsw-alias-label-caption: var(--dsw-alias-label-tertiary) !important;
}
${page} :is([data-plugin-panel], [data-plugin-body], [data-testid="task-manager-page"], [data-dsh-plugin="skill-explorer"]),
${page} [data-mnemon-surface],
${page} [data-mnemon-surface] > header,
${page} [data-mnemon-surface] :is([data-testid="mnemon-canvas"], [class$="_topNavigation"], [class*="_topNavigation "]) {
  background: transparent !important;
}
${page} [data-plugin-panel] :is([class$="_navigationShell"], [class*="_navigationShell "]) {
  background: color-mix(in srgb, var(--wsk-rail) 24%, transparent) !important;
}
${page} [data-plugin-body] > [data-plugin-bar] {
  background: var(--wsk-base) !important;
  border-bottom-color: var(--wsk-line) !important;
}
/* Let the image show through the tabs until content scrolls underneath. */
@supports (container-type: scroll-state) {
  ${page} [data-plugin-body] { container-type: scroll-state; }
  @container not scroll-state(scrollable: top) {
    ${page} [data-plugin-body] > [data-plugin-bar] {
      background: color-mix(in srgb, var(--wsk-rail) 24%, transparent) !important;
    }
  }
}
${emptyState} {
  box-sizing: border-box;
  align-self: center;
  width: fit-content;
  max-width: min(100%, 26rem);
  padding: 20px clamp(16px, 2.5vw, 32px) 26px;
  border-radius: 18px;
  border: 1px solid ${s.hairline ? 'var(--wsk-line)' : 'transparent'};
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--wsk-raised) max(68%, var(--wsk-card)), transparent);
  box-shadow: 0 8px 28px rgb(0 0 0 / 7%);
}
${offsetArt ? `
@media ${wideScreen} {
  ${page} [data-plugin-panel] [data-empty]:has([data-plugin-empty-artwork]) {
    justify-content: flex-end;
    padding-bottom: clamp(32px, 9vh, 104px);
  }
  ${emptyState} {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: 16px;
    text-align: start;
    padding: 16px 22px;
  }
  ${page} [data-plugin-empty-artwork] {
    grid-row: 1 / 3;
    width: 64px;
    height: 64px;
    margin: 0;
  }
}
` : ''}
` : `
${GLOBAL}, ${GLOBAL} #root, ${GLOBAL} ${center}, ${GLOBAL} ${right}, ${GLOBAL} [data-rightbar-col] {
  background: var(--wsk-base) !important;
}
${GLOBAL} ${frame}, ${GLOBAL} ${frame}::before, ${GLOBAL} ${sidebar} {
  background: var(--wsk-rail) !important;
  box-shadow: none !important;
}
${GLOBAL} ${sidebar} {
  border-inline-end: 1px solid var(--wsk-line) !important;
}
`}

${WALL} {
  color: var(--wsk-ink);
  --wsk-bubble: var(--wsk-bubble-alpha);
  --wsk-light-veil: color-mix(in srgb, var(--wsk-base) ${s.protect ? '78%' : '0%'}, var(--wsk-veil-tint));
  --wsk-input-fill: color-mix(in srgb, var(--wsk-raised) ${s.protect ? '78%' : '0%'}, var(--wsk-composer-tint));
  --wsk-rail-fill: color-mix(in srgb, var(--wsk-rail) ${s.protect ? '78%' : '0%'}, var(--wsk-sidebar-tint));
  --wsk-card: var(--wsk-elevated-alpha);
  --dsw-specific-sidebar-tint: transparent !important;
  --dsw-specific-sidebar-wash-top: transparent !important;
  --dsw-specific-sidebar-wash-bottom: transparent !important;
}
${DARK} {
  --wsk-bubble: var(--wsk-bubble-alpha-dark);
  --wsk-input-fill: var(--wsk-composer-tint);
  --wsk-rail-fill: var(--wsk-sidebar-tint);
  --wsk-card: var(--wsk-elevated-dark);
  --wsk-art-ink: var(--wsk-ink);
}
${WALL} ${sidebar},
${PBD} :is([data-conversation-scroll], [data-dsh-claude-transcript], [data-composer-seat]) {
  --dsw-alias-label-secondary: color-mix(in srgb, var(--wsk-ink) 60%, var(--wsk-sub)) !important;
  --dsw-alias-label-tertiary: var(--wsk-sub) !important;
  --dsw-alias-label-caption: var(--wsk-sub) !important;
  --dsw-specific-bubble: color-mix(in srgb, var(--wsk-raised) var(--wsk-bubble), transparent) !important;
  --dsw-alias-markdown-code-block: color-mix(in srgb, var(--wsk-base) var(--wsk-code-alpha), transparent) !important;
  --dsw-alias-markdown-code-block-banner: var(--dsw-alias-markdown-code-block) !important;
  --dsw-alias-markdown-inline-code: var(--dsw-alias-markdown-code-block) !important;
}

/* Static GPU wallpaper layer: filter computed once, never re-blurred on scroll */
${WALL}::before {
  content: "" !important;
  position: fixed !important;
  inset: var(--wsk-wall-inset, 0px) !important;
  z-index: -2 !important;
  pointer-events: none !important;
  display: block !important;
  background-color: var(--wsk-base) !important;
  background-image: ${cssUrl(wallUrl)} !important;
  background-repeat: no-repeat !important;
  background-size: ${s.fit === 'stretch' ? '100% 100%' : s.fit} !important;
  background-position: ${s.posX}% ${s.posY}% !important;
  background-attachment: scroll !important;
  filter: ${lightWallFilter} !important;
  -webkit-filter: ${lightWallFilter} !important;
  transform: translate3d(0, 0, 0) !important;
  opacity: 1 !important;
}
${DARK}::before {
  filter: ${darkWallFilter} !important;
  -webkit-filter: ${darkWallFilter} !important;
}

${WALL}::after {
  content: "" !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: -1 !important;
  pointer-events: none !important;
  display: block !important;
  opacity: 1 !important;
  background: ${veilGradient} !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

${DARK}::after {
  background: ${darkVeilGradient} !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

${WALL} :where(${SHELL}),
${PBD} :where(${COLS}) {
  background-color: transparent !important;
  background-image: none !important;
}

${WALL} ${frame} {
  --dsw-specific-sidebar-fill: transparent !important;
  --dsh-claude-sidebar-canvas: transparent !important;
  background: transparent !important;
}
${WALL} ${frame}::before {
  background: transparent !important;
}
${WALL} ${sidebar} {
  background: ${railFill} !important;
  border: 0 !important;
  outline: 0 !important;
  box-shadow: 0 calc(-1 * var(--dsh-windows-titlebar-height, 40px)) 0 0 ${railFill} !important;
  backdrop-filter: none !important;
  text-shadow: ${edge};
}
${WALL} :is([data-pane="sidebar"], [data-slot="sidebar"], [data-dsh-claude-part~="sidebar-root"], span[style*="--dsw-specific-sidebar-fill"], [data-side="sidebar"], .dshDesktopSidebarSurface, [data-dsh-claude-part~="logo-row"]) {
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
${WALL} [data-dsh-claude-part~="layout-frame"] :is([class$="_handle"], [class*="_handle "]),
${WALL} [data-dsh-claude-part~="layout-frame"] :is([class$="_handle"], [class*="_handle "])::before,
${WALL} [data-dsh-claude-part~="layout-frame"] :is([class$="_handle"], [class*="_handle "])::after {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border-color: transparent !important;
  box-shadow: none !important;
}
${WALL} :is([data-rightbar-col], [data-slot="rightbar-column"], [data-dsh-claude-holds~="rightbar-column"]) {
  background-color: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
${PBD} [data-variant="think"][data-expanded] [data-disclosure-header],
${PBD} [class*="_stickyHeader"], ${PBD} [class$="_stickyHeader"] {
  background-color: transparent !important;
}
${WALL} [data-dsh-claude-holds~="sidebar-column"]::before,
${WALL} [data-side="sidebar"]::before,
${PSEUDO} {
  background: transparent !important;
  display: none !important;
}

${PBD} [data-dsh-claude-question-surface] {
  background: color-mix(in srgb, var(--wsk-raised) var(--wsk-card), transparent) !important;
  border-color: ${s.hairline ? 'var(--wsk-line)' : 'transparent'} !important;
}

${PBD} [data-composer-card] {
  --dsw-specific-input-major: ${composerFill} !important;
  --dsh-claude-input-surface: ${composerFill} !important;
  --dsh-claude-input-ink-primary: var(--wsk-ink) !important;
  --dsh-claude-input-ink-secondary: var(--wsk-sub) !important;
  --dsh-claude-input-ink-tertiary: var(--wsk-sub) !important;
  --dsh-claude-input-ink-caption: var(--wsk-sub) !important;
  --dsw-specific-selector: color-mix(in srgb, var(--wsk-input-fill) 70%, transparent) !important;
  background: ${composerFill} !important;
  backdrop-filter: ${composerBlurCss} !important;
  border-radius: var(--wsk-composer-radius, 14px) !important;
  border-color: ${s.hairline ? 'color-mix(in srgb, var(--wsk-ink) var(--wsk-composer-rim), transparent)' : 'transparent'} !important;
  box-shadow: 0 8px 28px rgb(0 0 0 / calc(var(--wsk-composer-shadow-alpha) * .65)) !important;
  transition: border-color .16s ease, outline-color .16s ease;
}
${PBD} [data-composer-card]:focus-within {
  outline: 2px solid color-mix(in srgb, var(--wsk-accent) 46%, transparent);
  outline-offset: 2px;
}
${PBD} [data-composer-card] :is(textarea, [contenteditable="true"], [contenteditable="true"] p) {
  color: var(--wsk-ink) !important;
  text-shadow: ${edge} !important;
}
${PBD} [data-composer-card] [data-composer-placeholder],
${PBD} [data-composer-card] textarea::placeholder {
  color: var(--wsk-sub) !important;
  text-shadow: ${edge} !important;
  opacity: 1;
}

/* Let text inherit the font tokens. Avoid matching every glyph in math and code. */
${ALL}, ${ALL} :where(#root, button, input, textarea, select, [contenteditable="true"], [data-text-interaction-source]):not([class*="iconfont"], [class*="material-symbols"]) {
  font-family: ${textFont} !important;
  font-synthesis: none;
}
${ALL} :is(pre, code, kbd, samp, .cm-line):not(.katex, .katex *) {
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
${PBD} :is([data-slot="top-strip"], [data-dsh-header-band], [data-conversation-scroll], [data-dsh-claude-transcript]) {
  text-shadow: ${edge};
}
${PBD} :is([data-conversation-scroll], [data-dsh-claude-transcript]) .katex {
  text-shadow: ${s.protect ? '0 1px 0 var(--wsk-edge)' : 'none'};
}
${WALL} :is([data-pane="sidebar"], [data-slot="sidebar-column"], [class*="_sidebarCol"], [data-slot="sidebar"], [data-dsh-claude-part~="sidebar-root"]) :is(button, a, label, span, div, p, time, small, [role="tab"], [role="treeitem"]):not([class*="icon"]):not(h1, h2, h3, h4) {
  font-weight: 500;
}
${PBD} :is([data-dsh-header-band], [data-slot="top-strip"], [data-rightbar-col]) :is(button, label, time, small, [role="tab"]) {
  font-weight: 500;
}
${PBD} :is([data-conversation-scroll], [data-dsh-claude-transcript], [data-markdown], article) :is(p, li, blockquote):not(pre *, code *, .katex *) {
  line-height: 1.78;
  font-weight: 450;
}
${offsetArt ? `
@media ${wideScreen} {
  ${PBD} [data-content-phase="hero"]:not([data-conversation-variant="embedded"]) [data-composer-seat] :is([class$="_composerHero"], [class*="_composerHero "]) {
    --dsh-composer-card-max-width: 1000px;
    width: min(100%, calc(var(--dsh-composer-card-max-width) + 2 * var(--dsh-composer-side-clearance)));
    margin-inline: auto;
  }
}
${PBD} [data-content-phase="hero"] [data-composer-card] {
  box-shadow: 0 10px 30px rgb(26 41 80 / calc(var(--wsk-composer-shadow-alpha) * .55)), inset 0 1px 0 rgb(255 255 255 / .12) !important;
}
${PBD} #root .wsk-greeting { color: var(--wsk-art-ink); letter-spacing: .025em; --wsk-sun: color-mix(in srgb, #d99b49 80%, var(--wsk-ink)); }
` : ''}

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
  color: var(--wsk-sun, var(--wsk-accent));
  pointer-events: none;
}


/* Electron's title-bar drag area ignores CSS stacking order. */
.wsk-header-seat, #dsh-whale-skin-trigger, #dsh-whale-skin-panel {
  -webkit-app-region: no-drag !important; app-region: no-drag !important;
  pointer-events: auto !important;
}
.wsk-header-seat { display: inline-flex; flex: none; align-items: center; position: relative; z-index: 10; }
#dsh-whale-skin-trigger {
  display: inline-flex !important; align-items: center; justify-content: center; gap: 5px;
  height: 28px; padding: 0 7px; border-radius: 8px; white-space: nowrap;
  border: 0 !important; cursor: pointer; font: 500 12px/1 var(--dsw-font-family, ${TEXT_FONT}) !important;
  background: transparent !important; color: var(--dsw-alias-label-secondary, #453f38) !important;
  opacity: 1 !important; visibility: visible !important; flex: none; touch-action: manipulation;
}
#dsh-whale-skin-trigger > * { pointer-events: none !important; }
#dsh-whale-skin-trigger svg { width: 16px; height: 16px; }
#dsh-whale-skin-trigger:is(:hover, [data-active="true"]) {
  background: color-mix(in srgb, var(--wsk-accent) 14%, transparent) !important; color: var(--wsk-accent) !important;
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
  display: none; width: min(364px, calc(100vw - 24px)); max-height: calc(100vh - 72px); overflow-y: auto; scrollbar-width: thin;
  box-sizing: border-box; inset: auto; margin: 0; padding: 0; overscroll-behavior: contain;
  scrollbar-gutter: stable both-edges; contain: layout style;
  border-radius: 14px; position: fixed; z-index: 2147483000;
}
#dsh-whale-skin-panel[data-open="true"] {
  display: block; transform: translate3d(0, 0, 0); backface-visibility: hidden; will-change: scroll-position;
}
${H} #dsh-whale-skin-panel {
  --wsk-btn: color-mix(in srgb, var(--wsk-ink) 4%, var(--wsk-panel));
  --wsk-panel: color-mix(in srgb, var(--wsk-raised) 60%, var(--wsk-base));
  --wsk-track: color-mix(in srgb, var(--wsk-ink) 9%, var(--wsk-panel));
  --wsk-active: color-mix(in srgb, var(--wsk-accent) 14%, var(--wsk-panel));
  color: var(--wsk-ink);
  background: var(--wsk-panel) !important;
  border: 1px solid var(--wsk-line);
  box-shadow: 0 4px 10px rgb(0 0 0 / 9%), 0 18px 54px rgb(0 0 0 / 22%);
  scrollbar-color: color-mix(in srgb, var(--wsk-ink) 26%, transparent) transparent;
}

${panelCss(panel, `${H} #dsh-whale-skin-panel`)}
@media (prefers-reduced-motion: reduce) {
  #dsh-whale-skin-panel *, #dsh-whale-skin-panel *::after, ${PBD} [data-composer-card] { transition: none !important; }
}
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
      let dirty = true;
      let persistTimer = 0;
      const listeners = new Set();

      function flushPersist() {
        if (persistTimer) { clearTimeout(persistTimer); persistTimer = 0; }
        if (disposed || !dirty) return;
        const wasSaved = saved;
        try {
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(state));
          dirty = false;
          saved = true;
        } catch { saved = false; }
        if (saved !== wasSaved) for (const fn of [...listeners]) fn(state);
      }
      flushPersist();
      function schedulePersist() {
        dirty = true;
        if (persistTimer) return;
        persistTimer = setTimeout(flushPersist, 200);
      }
      const onPageHide = () => flushPersist();
      window.addEventListener('pagehide', onPageHide);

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

      let onLiveFn = null;
      function setLive(patch) {
        if (disposed) return;
        state = sanitize({ ...state, ...patch });
        schedulePersist();
        if (onLiveFn) onLiveFn(state, patch);
      }
      function commitLive() {
        if (disposed) return;
        flushPersist();
        emit();
      }

      function nextSource() {
        generation++;
        cancelLoad?.();
        warning = '';
        return generation;
      }

      function releaseUpload() {
        if (uploadBlobUrl) URL.revokeObjectURL(uploadBlobUrl);
        uploadBlobUrl = null;
      }

      const onStorage = (e) => {
        if (disposed || (e.key !== SETTINGS_KEY && e.key !== null)) return;
        if (e.storageArea && e.storageArea !== localStorage) return;
        let incoming;
        try { incoming = e.newValue ? sanitize(JSON.parse(e.newValue)) : { ...DEFAULTS }; }
        catch { return; }
        if (persistTimer) { clearTimeout(persistTimer); persistTimer = 0; }
        const changed = state.source !== incoming.source ||
          (incoming.source === 'url' && incoming.url !== state.url) ||
          (incoming.source === 'upload' && incoming.uploadRevision !== state.uploadRevision);
        state = incoming;
        dirty = false;
        saved = true;
        if (changed || !e.newValue) {
          nextSource();
          releaseUpload();
          remoteReady = '';
          void restoreWallpaper();
        }
        emit();
      };
      window.addEventListener('storage', onStorage);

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
          const timer = setTimeout(() => finish(new Error(t('errTimeout'))), 12000);
          cancelLoad = () => finish(new Error(t('errCancelled')));
          im.onload = () => finish(im.naturalWidth ? null : new Error(t('errNotImage')));
          im.onerror = () => finish(new Error(t('errLoadImg')));
          im.src = url;
        });
      }

      async function restoreWallpaper() {
        const stamp = generation;
        try {
          if (state.source === 'upload') {
            const blob = await idbRead(DB_WALL_KEY);
            if (disposed || stamp !== generation) return;
            if (!blob?.size) throw new Error(t('errLoadImg'));
            uploadBlobUrl = URL.createObjectURL(blob);
          } else if (state.source === 'url') {
            const url = state.url;
            await checkImage(url);
            if (disposed || stamp !== generation) return;
            remoteReady = url;
          } else return;
        } catch {
          if (disposed || stamp !== generation) return;
          warning = t('warnFallback');
        }
        emit();
      }

      return {
        get: () => state,
        warning: () => warning,
        saved: () => saved,
        effectiveUrl,
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
        refresh() { emit(); },
        flushPersist,
        setLive,
        commitLive,
        set onLive(fn) { onLiveFn = fn; },
        set(patch) {
          if (disposed) return;
          if (patch.source) {
            nextSource();
            if (patch.source !== 'upload') releaseUpload();
            if (patch.source !== 'url') remoteReady = '';
          }
          state = sanitize({ ...state, ...patch });
          schedulePersist();
          emit();
        },
        reset() { this.set(DEFAULTS); },
        dispose() {
          flushPersist();
          disposed = true;
          nextSource();
          if (persistTimer) { clearTimeout(persistTimer); persistTimer = 0; }
          window.removeEventListener('storage', onStorage);
          window.removeEventListener('pagehide', onPageHide);
          listeners.clear();
          releaseUpload();
        },
        restoreWallpaper,
        async importFile(file) {
          if (!file || !file.type.startsWith('image/')) throw new Error(t('errPickImage'));
          if (file.size > 32 * 1024 * 1024) throw new Error(t('errTooBig'));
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
              im.onerror = () => { URL.revokeObjectURL(srcUrl); reject(new Error(t('errDecode'))); };
              im.src = srcUrl;
            });
            drawSrc = img; width = img.naturalWidth; height = img.naturalHeight;
          }
          try {
            if (!width || !height) throw new Error(t('errBadSize'));
            const scale = Math.min(1, 2560 / Math.max(width, height));
            const w = Math.max(1, Math.round(width * scale));
            const h = Math.max(1, Math.round(height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            const ctx2d = canvas.getContext('2d');
            if (!ctx2d) throw new Error(t('errCompress'));
            ctx2d.drawImage(drawSrc, 0, 0, w, h);
            const outBlob = await new Promise((resolve) => {
              if (canvas.toBlob) canvas.toBlob((b) => resolve(b), 'image/webp', 0.88);
              else resolve(null);
            });
            if (!outBlob || !outBlob.size) throw new Error(t('errCompress'));
            if (disposed || stamp !== generation) return false;
            await idbWrite(DB_WALL_KEY, outBlob);
            if (disposed || stamp !== generation) return false;
            releaseUpload();
            uploadBlobUrl = URL.createObjectURL(outBlob);
            // Replacing an upload must change localStorage even if all sliders stay the same.
            this.set({ source: 'upload', uploadRevision: window.crypto?.randomUUID?.() || Date.now() + '-' + Math.random() });
            return true;
          } finally {
            if (bitmap && bitmap.close) bitmap.close();
            if (srcUrl) URL.revokeObjectURL(srcUrl);
          }
        },
        async applyUrl(rawUrl) {
          const u = imageUrl(String(rawUrl || '').trim());
          if (!u) throw new Error(t('errBadUrl'));
          const stamp = nextSource();
          try { await checkImage(u); }
          catch (error) {
            if (disposed || stamp !== generation) return false;
            throw error;
          }
          if (disposed || stamp !== generation) return false;
          remoteReady = u;
          this.set({ url: u, source: 'url' });
          return true;
        },
      };
    }

    let activePanelTab = 'wall';

    function renderPanel(container, store, opts) {
      const options = Object.assign({ showHeader: true, onClose: null }, opts || {});
      const root = document.createElement('div');
      root.className = 'wsk-body';
      const bindings = [];

      function bind(el, key, attr) {
        bindings.push({ el, key, attr: attr || 'textContent' });
        el[attr || 'textContent'] = t(key);
        return el;
      }

      function makeBtn(key) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wsk-btn';
        if (key) bind(b, key);
        return b;
      }

      const secTitles = {};
      function sectionTitle(key) {
        if (secTitles[key]) return secTitles[key];
        const el = document.createElement('div');
        el.className = 'wsk-sec';
        bind(el, key);
        secTitles[key] = el;
        return el;
      }

      const toolbar = document.createElement('div');
      toolbar.className = 'wsk-toolbar';
      if (options.showHeader) {
        const head = document.createElement('div');
        head.className = 'wsk-head';
        const left = document.createElement('div');
        const titleEl = document.createElement('div');
        titleEl.className = 'wsk-title';
        bind(titleEl, 'title');
        const sub = document.createElement('div');
        sub.className = 'wsk-subtitle';
        bind(sub, 'subtitle');
        left.append(titleEl, sub);
        const closeBtn = document.createElement('button');
        closeBtn.className = 'wsk-close';
        closeBtn.type = 'button';
        closeBtn.textContent = '×';
        bind(closeBtn, 'closeTitle', 'title');
        closeBtn.setAttribute('aria-label', t('closeTitle'));
        closeBtn.addEventListener('click', () => {
          if (typeof options.onClose === 'function') options.onClose();
        });
        head.append(left, closeBtn);
        toolbar.appendChild(head);
      }

      // Presets set only their own tints. Vivid restores the theme veil.
      function applyPreset(pr) {
        const patch = { ...pr.v };
        for (const [prop, { flag }] of Object.entries(TINTS)) {
          if (prop in patch) patch[flag] = pr === IMMERSIVE;
        }
        store.set(patch);
      }
      const presetsEl = document.createElement('div');
      presetsEl.className = 'wsk-presets';
      const presetBtns = PRESETS.map((pr) => {
        const b = makeBtn(pr.labelKey);
        b.addEventListener('click', () => applyPreset(pr));
        presetsEl.appendChild(b);
        return { el: b, def: pr };
      });
      root.appendChild(presetsEl);

      root.appendChild(sectionTitle('secWallpaper'));
      const preview = document.createElement('div');
      preview.className = 'wsk-preview';
      const previewTag = document.createElement('div');
      previewTag.className = 'wsk-preview-tag';
      preview.appendChild(previewTag);
      root.appendChild(preview);

      const srcBtns = document.createElement('div');
      srcBtns.className = 'wsk-src-btns';
      const btnBuiltin = makeBtn('srcBuiltin');
      const btnUpload = makeBtn('srcUpload');
      const btnUrl = makeBtn('srcUrl');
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
      bind(urlInput, 'urlPlaceholder', 'placeholder');
      urlInput.spellcheck = false;
      urlInput.setAttribute('aria-label', t('urlAria'));
      bindings.push({ el: urlInput, key: 'urlAria', attr: 'ariaLabel' });
      urlInput.autocomplete = 'off';
      const urlApply = makeBtn('apply');
      urlRow.append(urlInput, urlApply);
      root.appendChild(urlRow);

      const status = document.createElement('div');
      status.className = 'wsk-status';
      status.setAttribute('role', 'status');
      root.appendChild(status);

      let urlRowOpen = false;
      let busy = false;

      function setStatus(text, isErr) {
        status.textContent = text || '';
        status.dataset.error = isErr ? 'true' : 'false';
      }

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
        setStatus(t('stCompressing'), false);
        try {
          if (!await store.importFile(f)) { setStatus(''); return; }
          setStatus(t('stUploadOk'), false);
        } catch (e) {
          setStatus((e && e.message) || t('errImport'), true);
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
        if (!val) { setStatus(t('stNeedUrl'), true); return; }
        busy = true;
        urlApply.disabled = true;
        setStatus(t('stTesting'), false);
        try {
          if (!await store.applyUrl(val)) { setStatus(''); return; }
          setStatus(t('stUrlOk'), false);
        } catch (e) {
          setStatus((e && e.message) || t('errApply'), true);
        } finally {
          busy = false;
          urlApply.disabled = false;
        }
      }
      urlApply.addEventListener('click', submitUrl);
      urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); submitUrl(); }
      });

      root.appendChild(sectionTitle('secFit'));
      const fitRow = document.createElement('div');
      fitRow.className = 'wsk-fit-row';
      const seg = document.createElement('div');
      seg.className = 'wsk-seg';
      const fitBtns = [
        { v: 'cover', key: 'fitCover' },
        { v: 'contain', key: 'fitContain' },
        { v: 'stretch', key: 'fitStretch' },
      ].map((d) => {
        const b = document.createElement('button');
        b.type = 'button';
        bind(b, d.key);
        b.addEventListener('click', () => store.set({ fit: d.v }));
        seg.appendChild(b);
        return { el: b, v: d.v };
      });
      const posWrap = document.createElement('div');
      posWrap.className = 'wsk-pos-wrap';
      const posLabel = document.createElement('span');
      posLabel.className = 'wsk-pos-label';
      bind(posLabel, 'posLabel');
      const grid = document.createElement('div');
      grid.className = 'wsk-grid';
      const gridBtns = [];
      for (const py of [0, 50, 100]) {
        for (const px of [0, 50, 100]) {
          const b = document.createElement('button');
          b.type = 'button';
          const labelKey = 'pos_' + px + '_' + py;
          MESSAGES.zh[labelKey] = '焦点 ' + ['上', '中', '下'][py / 50] + ['左', '中', '右'][px / 50];
          MESSAGES.en[labelKey] = 'Focus ' + ['top', 'middle', 'bottom'][py / 50] + ' ' + ['left', 'center', 'right'][px / 50];
          b.title = t(labelKey);
          b.setAttribute('aria-label', t(labelKey));
          bindings.push({ el: b, key: labelKey, attr: 'title' });
          bindings.push({ el: b, key: labelKey, attr: 'ariaLabel' });
          b.addEventListener('click', () => store.set({ posX: px, posY: py }));
          grid.appendChild(b);
          gridBtns.push({ el: b, x: px, y: py });
        }
      }
      posWrap.append(posLabel, grid);
      fitRow.append(seg, posWrap);
      root.appendChild(fitRow);

      root.appendChild(sectionTitle('secWallTone'));
      const colorRows = {};
      const colorFields = {};
      const makeColorField = (labelKey, prop) => {
        const wrap = document.createElement('div');
        wrap.className = 'ws-row wsk-color-row';
        const name = document.createElement('span');
        bind(name, labelKey);
        const { flag } = TINTS[prop];
        const follow = makeBtn('follow');
        follow.className = 'wsk-btn wsk-follow';
        follow.addEventListener('click', () => store.set({ [flag]: !store.get()[flag] }));
        const swatch = document.createElement('label');
        swatch.className = 'wsk-swatch';
        const input = document.createElement('input');
        input.type = 'color';
        input.value = store.get()[prop];
        input.setAttribute('aria-label', t(labelKey));
        bindings.push({ el: input, key: labelKey, attr: 'ariaLabel' });
        const hex = document.createElement('span');
        hex.className = 'wsk-hex';
        hex.textContent = String(store.get()[prop]).toUpperCase();
        input.addEventListener('input', () => {
          hex.textContent = input.value.toUpperCase();
          follow.dataset.active = 'false';
          follow.setAttribute('aria-pressed', 'false');
          store.setLive({ [prop]: input.value, [flag]: false });
        });
        input.addEventListener('change', () => store.commitLive());
        swatch.append(input, hex);
        wrap.append(name, follow, swatch);
        colorRows[prop] = wrap;
        colorFields[prop] = { input, hex, follow, labelKey };
        return input;
      };
      makeColorField('veilColorLabel', 'veilColor');
      makeColorField('composerColorLabel', 'composerColor');
      makeColorField('sidebarColorLabel', 'sidebarColor');

      root.appendChild(sectionTitle('secComposer'));
      const composerPresetsRow = document.createElement('div');
      composerPresetsRow.className = 'wsk-presets';
      const composerPresetBtns = COMPOSER_PRESETS.map((pr) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wsk-btn';
        bind(b, pr.labelKey);
        b.addEventListener('click', () => applyPreset(pr));
        composerPresetsRow.appendChild(b);
        return { el: b, def: pr };
      });
      root.appendChild(composerPresetsRow);

      const sliderDefs = [
        { key: 'composerOpacity', labelKey: 'slComposerOpacity', min: 0, max: 0.95, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
        { key: 'composerBlur', labelKey: 'slComposerBlur', min: 0, max: 40, step: 1, fmt: (v) => Number(v) === 0 ? t('offText') : Math.round(v) + ' px' },
        { key: 'composerEdge', labelKey: 'slComposerEdge', min: 0, max: 0.8, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
        { key: 'composerRadius', labelKey: 'slComposerRadius', min: 0, max: 28, step: 1, fmt: (v) => Math.round(v) + ' px' },
        { key: 'composerShadow', labelKey: 'slComposerShadow', min: 0, max: 0.85, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
        { key: 'veilOpacity', labelKey: 'slVeilOpacity', min: 0, max: 0.85, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
        { key: 'sidebarOpacity', labelKey: 'slSidebarTint', min: 0, max: 0.8, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
        { key: 'blur', labelKey: 'slBlur', min: 0, max: 40, step: 1, fmt: (v) => Number(v) === 0 ? t('offText') : Math.round(v) + ' px' },
        { key: 'saturate', labelKey: 'slSaturate', min: 80, max: 180, step: 1, fmt: (v) => Math.round(v) + '%' },
        { key: 'contrast', labelKey: 'slContrast', min: 80, max: 140, step: 1, fmt: (v) => Math.round(v) + '%' },
        { key: 'opacity', labelKey: 'slOpacity', min: 0.15, max: 0.96, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
        { key: 'cardTint', labelKey: 'slCardTint', min: 0, max: 0.4, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
      ];
      let insertedToneTitle = false;
      const sliderRefs = sliderDefs.map((d) => {
        if (d.key === 'veilOpacity' && !insertedToneTitle) {
          insertedToneTitle = true;
          root.appendChild(sectionTitle('secWallFeel'));
        }
        const wrap = document.createElement('div');
        wrap.className = 'ws-row';
        const label = document.createElement('div');
        label.className = 'ws-label';
        const name = document.createElement('span');
        bind(name, d.labelKey);
        const val = document.createElement('span');
        val.className = 'ws-val';
        label.append(name, val);
        const input = document.createElement('input');
        input.type = 'range';
        input.setAttribute('aria-label', t(d.labelKey));
        bindings.push({ el: input, key: d.labelKey, attr: 'ariaLabel' });
        input.min = String(d.min);
        input.max = String(d.max);
        input.step = String(d.step);
        input.value = String(store.get()[d.key]);
        val.textContent = d.fmt(store.get()[d.key]);
        const fillPct = () => `${((Number(input.value) - d.min) / (d.max - d.min || 1)) * 100}%`;
        input.style.setProperty('--wsk-fill', fillPct());
        input.addEventListener('input', () => {
          const v = Number(input.value);
          val.textContent = d.fmt(v);
          input.style.setProperty('--wsk-fill', fillPct());
          store.setLive({ [d.key]: v });
        });
        input.addEventListener('change', () => store.commitLive());
        input.addEventListener('pointerup', () => store.flushPersist());
        wrap.append(label, input);
        root.appendChild(wrap);
        return { d, input, val, wrap };
      });

      root.appendChild(sectionTitle('secDetails'));
      const fontLabel = sectionTitle('fontLabel');
      root.appendChild(fontLabel);
      const fontRow = document.createElement('div');
      fontRow.className = 'wsk-presets';
      const fontPresetBtns = [
        { v: 'standard', labelKey: 'fontStandard' },
        { v: 'misans', labelKey: 'fontMiSans' },
        { v: 'yahei', labelKey: 'fontYaHei' },
      ].map((d) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wsk-btn';
        bind(b, d.labelKey);
        b.addEventListener('click', () => store.set({ fontPreset: d.v }));
        fontRow.appendChild(b);
        return { el: b, v: d.v };
      });
      root.appendChild(fontRow);
      const toggleDefs = [
        { key: 'hairline', labelKey: 'hairlineLabel' },
        { key: 'protect', labelKey: 'protectLabel' },
        { key: 'globalWallpaper', labelKey: 'globalWallpaper' },
        { key: 'artLayout', labelKey: 'artLayout' },
      ];
      const toggleRefs = toggleDefs.map((d) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'wsk-toggle-row';
        row.setAttribute('role', 'switch');
        const span = document.createElement('span');
        bind(span, d.labelKey);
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
      bind(resetBtn, 'reset');
      resetBtn.addEventListener('click', () => {
        urlRowOpen = false;
        urlRow.style.display = 'none';
        setStatus('');
        urlInput.value = '';
        store.reset();
      });
      const note = document.createElement('span');
      note.className = 'wsk-note';
      foot.append(resetBtn, note);

      const pages = {
        wall: document.createElement('div'),
        surface: document.createElement('div'),
        text: document.createElement('div'),
      };
      const tabDefs = [
        { id: 'wall', key: 'tabWall' },
        { id: 'surface', key: 'tabSurface' },
        { id: 'text', key: 'tabText' },
      ];
      const tabBar = document.createElement('div');
      tabBar.className = 'wsk-seg wsk-tabs';
      tabBar.setAttribute('role', 'tablist');
      const tabBtns = tabDefs.map((d) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.id = 'wsk-tab-' + d.id;
        b.setAttribute('aria-controls', 'wsk-page-' + d.id);
        b.addEventListener('keydown', e => {
          const i = tabDefs.indexOf(d), n = tabDefs.length;
          const next = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[e.key];
          if (!Number.isInteger(next)) return;
          e.preventDefault();
          selectTab(tabBtns[next].id);
          tabBtns[next].el.focus({ preventScroll: true });
        });
        bind(b, d.key);
        b.addEventListener('click', () => selectTab(d.id));
        tabBar.appendChild(b);
        return { el: b, id: d.id };
      });
      for (const d of tabDefs) {
        pages[d.id].className = 'wsk-tabpage';
        pages[d.id].id = 'wsk-page-' + d.id;
        pages[d.id].setAttribute('aria-labelledby', 'wsk-tab-' + d.id);
        pages[d.id].setAttribute('role', 'tabpanel');
      }
      const sliderRow = (k) => sliderRefs.find((r) => r.d.key === k)?.wrap;
      const toggleRow = (k) => toggleRefs.find((r) => r.key === k)?.row;
      const makeBox = (className, nodes) => {
        const box = document.createElement('div');
        box.className = className;
        for (const n of nodes) if (n) box.appendChild(n);
        return box;
      };
      const section = (...nodes) => makeBox('wsk-section', nodes);
      const group = (...nodes) => makeBox('wsk-group', nodes);
      const put = (page, nodes) => { for (const n of nodes) if (n) page.appendChild(n); };
      const wallSource = makeBox('wsk-stack', [preview, srcBtns, urlRow, status]);
      put(pages.wall, [
        wallSource,
        section(sectionTitle('secStyle'), presetsEl),
        section(secTitles.secFit, fitRow, group(toggleRow('artLayout'), toggleRow('globalWallpaper'))),
        section(secTitles.secWallFeel, group(
          colorRows.veilColor,
          ...['veilOpacity', 'blur', 'saturate', 'contrast'].map(sliderRow),
        )),
        fileInput,
      ]);
      put(pages.surface, [
        section(
          secTitles.secComposer, composerPresetsRow,
          group(
            colorRows.composerColor,
            sliderRow('composerOpacity'), sliderRow('composerBlur'), sliderRow('composerEdge'),
            toggleRow('hairline'), sliderRow('composerRadius'), sliderRow('composerShadow'),
          ),
        ),
        section(sectionTitle('secSidebar'), group(
          colorRows.sidebarColor, sliderRow('sidebarOpacity'),
        )),
      ]);
      put(pages.text, [
        section(fontLabel, fontRow),
        section(secTitles.secDetails, group(
          toggleRow('protect'), sliderRow('opacity'), sliderRow('cardTint'),
        )),
      ]);
      for (const ch of [...root.children]) {
        if (ch !== foot) ch.remove();
      }
      toolbar.appendChild(tabBar);
      root.append(toolbar, pages.wall, pages.surface, pages.text, foot);

      function selectTab(id) {
        activePanelTab = id;
        for (const p of Object.keys(pages)) pages[p].style.display = p === id ? '' : 'none';
        for (const t of tabBtns) {
          const on = t.id === id ? 'true' : 'false';
          t.el.dataset.active = on;
          t.el.tabIndex = t.id === id ? 0 : -1;
          t.el.setAttribute('aria-selected', on);
        }
        if (container && container.scrollTop) container.scrollTop = 0;
      }
      let lastPreviewKey = '';
      selectTab(activePanelTab);

      function renderDynamic() {
        for (const b of bindings) {
          const nv = t(b.key);
          if (b.attr === 'ariaLabel') {
            if (b.el.getAttribute('aria-label') !== nv) b.el.setAttribute('aria-label', nv);
          } else if (b.el[b.attr] !== nv) b.el[b.attr] = nv;
        }
        const s = store.get();
        const url = store.effectiveUrl();
        const pk = url + '|' + s.fit + '|' + s.posX + '|' + s.posY;
        if (pk !== lastPreviewKey) {
          lastPreviewKey = pk;
          preview.style.backgroundImage = cssUrl(url);
          preview.style.backgroundSize = s.fit === 'stretch' ? '100% 100%' : s.fit;
          preview.style.backgroundPosition = s.posX + '% ' + s.posY + '%';
          preview.style.backgroundRepeat = 'no-repeat';
        }
        const noteTxt = store.saved() ? t('stSaved') : t('stUnsaved');
        if (note.textContent !== noteTxt) note.textContent = noteTxt;
        const setActive = (el, on) => { const v = on ? 'true' : 'false'; if (el.dataset.active !== v) el.dataset.active = v; };
        for (const { el, def } of [...presetBtns, ...composerPresetBtns]) {
          setActive(el, Object.keys(def.v).every(k =>
            s[k] === def.v[k] && (!TINTS[k] || s[TINTS[k].flag] === (def === IMMERSIVE))));
        }
        for (const { el, v } of fontPresetBtns) setActive(el, s.fontPreset === v);
        for (const [prop, { flag }] of Object.entries(TINTS)) {
          const f = colorFields[prop];
          setActive(f.follow, s[flag]);
          f.follow.setAttribute('aria-pressed', String(s[flag]));
          f.follow.setAttribute('aria-label', t(f.labelKey) + ' · ' + t('follow'));
          if (document.activeElement !== f.input && f.input.value !== s[prop]) f.input.value = s[prop];
          const hx = s[flag] ? t('customTint') : s[prop].toUpperCase();
          if (f.hex.textContent !== hx) f.hex.textContent = hx;
        }
        setActive(btnBuiltin, s.source === 'builtin');
        setActive(btnUpload, s.source === 'upload');
        setActive(btnUrl, s.source === 'url' || urlRowOpen);
        const tagMap = { builtin: t('tagBuiltin'), upload: t('tagUpload'), url: t('tagUrl') };
        const tagTxt = store.warning() || (s.source !== 'builtin' && url === BUILTIN_WALLPAPER
          ? t('tagLoading') : tagMap[s.source]);
        const artToggle = toggleRow('artLayout');
        artToggle.style.display = s.source === 'builtin' && s.fit === 'cover' && s.posX === 100 && s.posY === 50 ? '' : 'none';
        if (previewTag.textContent !== tagTxt) previewTag.textContent = tagTxt;
        for (const { el, v } of fitBtns) setActive(el, s.fit === v);
        for (const { el, x, y } of gridBtns) setActive(el, s.posX === x && s.posY === y);
        for (const r of sliderRefs) {
          if (document.activeElement !== r.input) {
            const nv = String(s[r.d.key]);
            if (r.input.value !== nv) r.input.value = nv;
            r.input.style.setProperty('--wsk-fill', `${((s[r.d.key] - r.d.min) / (r.d.max - r.d.min || 1)) * 100}%`);
          }
          const nt = r.d.fmt(s[r.d.key]);
          if (r.val.textContent !== nt) r.val.textContent = nt;
        }
        for (const r of toggleRefs) {
          const on = Boolean(s[r.key]);
          if (r.sw.dataset.on !== (on ? 'true' : 'false')) {
            r.sw.dataset.on = on ? 'true' : 'false';
            r.row.setAttribute('aria-checked', on ? 'true' : 'false');
          }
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
        const hour = new Date().getHours();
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
      trigger.title = t('triggerTitle');
      trigger.setAttribute('aria-label', t('triggerTitle'));
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', 'dsh-whale-skin-panel');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.innerHTML = "<svg viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"2.5\" width=\"12\" height=\"11\" rx=\"2\"/><circle cx=\"5.5\" cy=\"6\" r=\"1\"/><path d=\"M2.5 11.5l3.2-3 2.4 2.1 2.6-2.6 2.8 3.5\"/></svg>";
      const glyph = trigger.querySelector('svg');
      glyph.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = t('triggerLabel');
      trigger.appendChild(label);

      const panel = document.createElement('div');
      panel.id = 'dsh-whale-skin-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', t('triggerTitle'));
      panel.dataset.open = 'false';
      const usePopover = typeof panel.showPopover === 'function';
      if (usePopover) panel.setAttribute('popover', 'manual');
      const disposeInner = renderPanel(panel, store, {
        showHeader: true, onClose: () => setOpen(false, true),
      });
      body.appendChild(panel);

      let lastPosKey = '';
      function position(force = false) {
        if (panel.dataset.open !== 'true') return;
        const r = trigger.getBoundingClientRect();
        const w = panel.offsetWidth;
        const top = Math.round(Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 160)));
        const left = Math.round(Math.max(12, Math.min(trigger.dataset.docked !== 'false' ? r.left : r.right - w, window.innerWidth - w - 12)));
        const maxH = Math.round(Math.max(0, window.innerHeight - top - 12));
        const key = top + ':' + left + ':' + maxH;
        if (!force && key === lastPosKey) return;
        lastPosKey = key;
        panel.style.top = top + 'px';
        panel.style.maxHeight = maxH + 'px';
        panel.style.left = left + 'px';
      }

      function setOpen(open, restoreFocus = false) {
        if (open === (panel.dataset.open === 'true')) return;
        panel.dataset.open = trigger.dataset.active = String(open);
        trigger.setAttribute('aria-expanded', String(open));
        if (usePopover) {
          if (open) panel.showPopover();
          else if (panel.matches(':popover-open')) panel.hidePopover();
        }
        if (open) position(true);
        else if (restoreFocus) trigger.focus({ preventScroll: true });
      }

      // DSH Desktop renders App and Edit in an open shadow tree. A sibling
      // button inherits the caption's own layout, type, hover and no-drag rules.
      const seats = new Set();
      let disposed = false, menu = null, menuStyle = null, menuHost = null;
      const baseTriggerClass = trigger.className;
      const MENU_PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'height', 'padding', 'borderRadius'];
      function clearMenuInline() {
        if (trigger.dataset.docked !== 'menu') return;
        trigger.className = baseTriggerClass;
        trigger.style.cssText = '';
        trigger.removeAttribute('style');
      }
      function syncMenuType() {
        if (!menu || trigger.dataset.docked !== 'menu') return;
        const edit = menu.querySelectorAll(':scope > button[role="menuitem"]')[1];
        if (!edit) return;
        const ecs = getComputedStyle(edit);
        for (const p of MENU_PROPS) trigger.style.setProperty(p, ecs[p], 'important');
      }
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
        if (e.target !== trigger && next !== trigger) return;
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        e.target.tabIndex = -1;
        next.tabIndex = 0;
        next.focus({ preventScroll: true });
      }
      function leaveMenu() {
        clearMenuInline();
        if (menu) {
          menu.removeEventListener('keydown', menuKeys, true);
          if (trigger.tabIndex === 0) {
            const first = menu.querySelector('button[role="menuitem"]');
            if (first) first.tabIndex = 0;
          }
          menu = null;
        }
        if (menuStyle) { menuStyle.remove(); menuStyle = null; }
        menuHost = null;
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
            trigger.className = edit.className || baseTriggerClass;
            edit.after(trigger);
            if (!menuStyle || menuHost !== host) {
              if (menuStyle) menuStyle.remove();
              menuStyle = document.createElement('style');
              menuStyle.textContent = '[role="menubar"]{font-family:var(--dsw-font-family)!important;}#dsh-whale-skin-trigger{font-family:var(--dsw-font-family)!important;-webkit-app-region:no-drag!important;app-region:no-drag!important;box-shadow:none!important;background-color:transparent!important;background-image:none!important;border:0!important;position:static!important;top:auto!important;right:auto!important;width:auto!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:0!important;margin:0!important;flex:none!important;}#dsh-whale-skin-trigger:hover,#dsh-whale-skin-trigger[data-active="true"]{background-color:var(--dsw-alias-interactive-bg-hover, color-mix(in srgb,currentColor 12%,transparent))!important;}';
              (host.shadowRoot || document.head).appendChild(menuStyle);
              menuHost = host;
            }
            menu.addEventListener('keydown', menuKeys, true);
          } else {
            trigger.dataset.docked = String(!!seat);
            trigger.removeAttribute('role');
            trigger.tabIndex = 0;
            trigger.removeAttribute('style');
            if (!glyph.isConnected) trigger.prepend(glyph);
            target.appendChild(trigger);
          }
        } else if (menu && trigger.dataset.docked === 'menu') {
          syncMenuType();
        }
        position();
      }
      const observer = new ResizeObserver(dock);
      const captionChanges = new MutationObserver(records => {
        for (let i = 0; i < records.length; i++) {
          const r = records[i];
          if (r.type === 'attributes') { dock(); return; }
          for (let j = 0; j < r.addedNodes.length; j++) {
            if (r.addedNodes[j].matches?.('[data-windows-menu]')) { dock(); return; }
          }
          for (let j = 0; j < r.removedNodes.length; j++) {
            if (r.removedNodes[j].matches?.('[data-windows-menu]')) { dock(); return; }
          }
        }
      });
      captionChanges.observe(body, { childList: true });
      captionChanges.observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-fullscreen', 'data-windows-titlebar', 'lang'],
      });
      window.addEventListener('resize', dock);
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
      const unsubLabels = store.subscribe(() => {
        label.textContent = t('triggerLabel');
        trigger.title = t('triggerTitle');
        trigger.setAttribute('aria-label', t('triggerTitle'));
        panel.setAttribute('aria-label', t('triggerTitle'));
      });
      const langObserver = new MutationObserver(() => store.refresh());
      langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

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
        leaveMenu();
        captionChanges.disconnect();
        observer.disconnect();
        if (typeof release === 'function') release();
        unsubLabels();
        langObserver.disconnect();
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
          const stopWatchingPanel = watchGlobalPanel(html, body);
          const hadWeWall = body.hasAttribute('data-we-wallpaper');

          html.setAttribute('data-dsh-whale-skin', '1');
          body.setAttribute('data-we-wallpaper', '');
          const syncDarkFlag = () => {
            const dark = body.hasAttribute('data-ds-dark-theme') || html.getAttribute('data-ds-theme-source') === 'dark';
            if (dark) html.setAttribute('data-dsh-whale-dark', '');
            else html.removeAttribute('data-dsh-whale-dark');
          };
          syncDarkFlag();
          const darkObserver = new MutationObserver(syncDarkFlag);
          darkObserver.observe(body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
          darkObserver.observe(html, { attributes: true, attributeFilter: ['data-ds-theme-source'] });

          const styleEl = document.createElement('style');
          styleEl.setAttribute('data-dsh-whale-skin', '');
          let paint = 0;
          let lastStaticKey = '';
          const VAR_NAMES = [
            '--wsk-follow-veil', '--wsk-follow-composer', '--wsk-follow-sidebar',
            '--wsk-paper', '--wsk-composer-color', '--wsk-sidebar-color',
            '--wsk-veil-alpha', '--wsk-dark-veil-alpha', '--wsk-dark-bright', '--wsk-wall-blur', '--wsk-wall-inset',
            '--wsk-wall-saturate', '--wsk-wall-contrast', '--wsk-composer-alpha', '--wsk-composer-blur-fx',
            '--wsk-composer-rim', '--wsk-composer-shadow-alpha',
            '--wsk-composer-radius', '--wsk-sidebar-alpha', '--wsk-elevated-alpha', '--wsk-bubble-alpha',
            '--wsk-bubble-alpha-dark', '--wsk-elevated-dark', '--wsk-code-alpha',
          ];
          const LIVE_VARS = {
            followVeil: ['--wsk-follow-veil'],
            followComposer: ['--wsk-follow-composer'],
            followSidebar: ['--wsk-follow-sidebar'],
            veilOpacity: ['--wsk-veil-alpha', '--wsk-dark-veil-alpha', '--wsk-dark-bright'],
            blur: ['--wsk-wall-blur', '--wsk-wall-inset'],
            saturate: ['--wsk-wall-saturate'],
            contrast: ['--wsk-wall-contrast'],
            composerOpacity: ['--wsk-composer-alpha'],
            composerBlur: ['--wsk-composer-blur-fx'],
            composerEdge: ['--wsk-composer-rim'],
            composerShadow: ['--wsk-composer-shadow-alpha'],
            composerRadius: ['--wsk-composer-radius'],
            sidebarOpacity: ['--wsk-sidebar-alpha'],
            veilColor: ['--wsk-paper'],
            composerColor: ['--wsk-composer-color'],
            sidebarColor: ['--wsk-sidebar-color'],
            opacity: ['--wsk-elevated-alpha', '--wsk-bubble-alpha', '--wsk-bubble-alpha-dark', '--wsk-elevated-dark', '--wsk-code-alpha'],
            cardTint: ['--wsk-elevated-alpha', '--wsk-bubble-alpha', '--wsk-bubble-alpha-dark', '--wsk-elevated-dark', '--wsk-code-alpha'],
          };
          const pctVar = (v) => `${Math.round(v * 10000) / 100}%`;
          const elevatedAlpha = (s) => Math.min(0.96, s.opacity + s.cardTint);
          const VAR_FN = {
            '--wsk-follow-veil': s => s.followVeil ? '100%' : '0%',
            '--wsk-follow-composer': s => s.followComposer ? '100%' : '0%',
            '--wsk-follow-sidebar': s => s.followSidebar ? '100%' : '0%',
            '--wsk-paper': (s) => s.veilColor,
            '--wsk-composer-color': (s) => s.composerColor,
            '--wsk-sidebar-color': (s) => s.sidebarColor,
            '--wsk-veil-alpha': (s) => pctVar(Math.min(0.85, Math.max(0, s.veilOpacity))),
            '--wsk-dark-veil-alpha': (s) => pctVar(Math.min(0.85, Math.max(s.protect ? 0.38 : 0, s.veilOpacity))),
            '--wsk-dark-bright': (s) => (Math.min(0.86, Math.max(0.56, (s.protect ? 0.60 : 0.70) - (s.veilOpacity - 0.42) * 0.12))).toFixed(3),
            '--wsk-wall-blur': (s) => s.blur + 'px',
            '--wsk-wall-inset': (s) => (s.blur > 0 ? '-32px' : '0px'),
            '--wsk-wall-saturate': (s) => (s.saturate / 100).toFixed(4).replace(/\.?0+$/, ''),
            '--wsk-wall-contrast': (s) => (s.contrast / 100).toFixed(4).replace(/\.?0+$/, ''),
            '--wsk-composer-alpha': (s) => pctVar(s.composerOpacity),
            '--wsk-composer-blur-fx': (s) => (s.composerBlur > 0 ? `blur(${s.composerBlur}px) saturate(125%)` : 'none'),
            '--wsk-composer-rim': s => pctVar(s.composerEdge),
            '--wsk-composer-shadow-alpha': (s) => s.composerShadow.toFixed(3),
            '--wsk-composer-radius': (s) => s.composerRadius + 'px',
            '--wsk-sidebar-alpha': (s) => pctVar(s.sidebarOpacity),
            '--wsk-elevated-alpha': (s) => pctVar(elevatedAlpha(s)),
            '--wsk-bubble-alpha': (s) => pctVar(Math.max(elevatedAlpha(s), 0.78)),
            '--wsk-bubble-alpha-dark': (s) => pctVar(Math.max(elevatedAlpha(s), 0.58)),
            '--wsk-elevated-dark': (s) => pctVar(Math.max(elevatedAlpha(s), 0.52)),
            '--wsk-code-alpha': (s) => pctVar(s.protect ? Math.max(s.opacity, 0.76) : s.opacity),
          };
          const lastVars = Object.create(null);
          const writeVar = (k, v) => {
            const next = String(v);
            if (lastVars[k] === next) return;
            lastVars[k] = next;
            html.style.setProperty(k, next);
          };
          const applyVars = (s, keys) => {
            const list = keys || VAR_NAMES;
            for (const k of list) {
              const fn = VAR_FN[k];
              if (fn) writeVar(k, fn(s));
            }
          };
          const paintNow = () => {
            paint = 0;
            const s = store.get();
            applyVars(s);
            const sig = JSON.stringify([store.effectiveUrl(), s.fit, s.posX, s.posY, s.fontPreset, s.hairline, s.protect, s.artLayout, s.globalWallpaper]);
            if (sig !== lastStaticKey) {
              lastStaticKey = sig;
              styleEl.textContent = buildCss(s, store.effectiveUrl());
            }
          };
          const liveVars = new Set();
          let livePaint = 0;
          const flushLive = () => {
            livePaint = 0;
            if (!liveVars.size) return;
            const list = [...liveVars];
            liveVars.clear();
            applyVars(store.get(), list);
          };
          const store = createStore(() => {
            if (paint) return;
            paint = requestAnimationFrame(paintNow);
          });
          store.onLive = (s, patch) => {
            for (const key of Object.keys(patch)) {
              const vars = LIVE_VARS[key];
              if (vars) for (const v of vars) liveVars.add(v);
              else for (const k of VAR_NAMES) liveVars.add(k);
            }
            if (!livePaint && liveVars.size) livePaint = requestAnimationFrame(flushLive);
          };
          paintNow();
          document.head.appendChild(styleEl);

          const cleanupFloating = mountFloating(body, store, ctx);
          const releaseGreeting = mountGreeting(ctx);
          store.restoreWallpaper();


          return () => {
            if (paint) cancelAnimationFrame(paint);
            if (livePaint) cancelAnimationFrame(livePaint);
            store.dispose();
            darkObserver.disconnect();
            stopWatchingPanel();
            if (typeof releaseGreeting === 'function') releaseGreeting();
            cleanupFloating();
            styleEl.remove();
            for (const k of VAR_NAMES) html.style.removeProperty(k);
            html.removeAttribute('data-dsh-whale-skin');
            html.removeAttribute('data-dsh-whale-dark');
            if (!hadWeWall) body.removeAttribute('data-we-wallpaper');
          };
        });
      },
    };
  },
});
