import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH || [
  process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA,
].filter(Boolean).map(dir => path.join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe')).find(file => fs.existsSync(file));
if (!CHROME) throw new Error('Set CHROME_PATH to a Chromium executable to run this benchmark.');
const clientCode = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8');
const bgPath = path.join(ROOT, 'assets', 'background.webp');

function buildTranscript() {
  const parts = [];
  for (let i = 0; i < 160; i++) {
    parts.push(`<div class="msg" data-turn="${i}"><p>第 ${i} 段测试文本，用来模拟真实聊天流式渲染时的 DOM 规模与选择器匹配开销。The quick brown fox jumps over the lazy dog.</p>` +
      `<p><span>行内代码 </span><code>const value_${i} = compute(${i});</code><span> 以及普通链接按钮</span></p>` +
      `<pre><code class="hljs">function demo${i}(a, b) { return a + b; }</code></pre></div>`);
  }
  return parts.join('');
}

function sidebarItems() {
  return Array.from({ length: 60 }, (_, i) => `<button class="side-item"><span>会话标题 ${i}</span></button>`).join('');
}

const HTML = `<!doctype html>
<html lang="zh-CN" data-ds-theme-source="dark">
<head><meta charset="utf-8">
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; font-family: Inter, "Microsoft YaHei", sans-serif; background: #191919; color: #eee; }
  [data-pane="sidebar"] { position: fixed; left: 0; top: 0; bottom: 0; width: 260px; overflow-y: auto; }
  .side-item { display: block; width: 90%; margin: 4px auto; height: 34px; background: rgba(255,255,255,.05); color: inherit; border: 0; border-radius: 6px; }
  [data-conversation-scroll] { position: absolute; left: 260px; right: 0; top: 48px; bottom: 110px; overflow-y: auto; }
  [data-composer-seat] { position: fixed; left: 300px; right: 60px; bottom: 12px; height: 88px; }
  [data-composer-card] { height: 100%; border-radius: 14px; background: #222; border: 1px solid #444; }
  textarea { width: 92%; height: 50px; background: transparent; border: 0; color: #eee; }
</style></head>
<body data-ds-dark-theme>
<aside data-pane="sidebar">${sidebarItems()}</aside>
<div data-slot="sidebar-column"></div>
<main id="root">
  <header data-slot="top-strip" style="position:fixed;top:0;left:260px;right:0;height:48px;display:flex;align-items:center;padding:0 16px;"></header>
  <div data-conversation-scroll>${buildTranscript()}</div>
  <div data-composer-seat><div data-composer-card><textarea placeholder="输入消息"></textarea></div></div>
</main>
<script>
window.__captured = null;
window.__ModuleLoader__ = { load(mod) { window.__wskMod = mod; } };
window.__wskRequire = (id) => ({ createElement: () => null, useEffect: () => {}, useState: (v) => [v, () => {}] });
</script>
<script src="/client.js"></script>
</body></html>`;

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname === '/bench.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(HTML);
    return;
  }
  if (u.pathname === '/client.js') {
    res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' });
    res.end(clientCode);
    return;
  }
  if (u.pathname === '/plugins/dsh-whale-skin/assets/background.webp' && fs.existsSync(bgPath)) {
    res.writeHead(200, { 'content-type': 'image/webp' });
    fs.createReadStream(bgPath).pipe(res);
    return;
  }
  res.writeHead(404);
  res.end();
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wsk-chrome-bench-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`,
  '--no-first-run', '--no-default-browser-check', '--window-size=1600,900',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });

const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  const timer = setTimeout(() => reject(new Error('Chrome CDP startup timeout')), 20000);
  chrome.stderr.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) { clearTimeout(timer); resolve(m[1]); }
  });
  chrome.on('exit', (code) => { clearTimeout(timer); reject(new Error('Chrome exited ' + code)); });
});

const ws = new WebSocket(wsUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let msgId = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const data = JSON.parse(ev.data);
  if (data.id && pending.has(data.id)) {
    const { resolve, reject } = pending.get(data.id);
    pending.delete(data.id);
    if (data.error) reject(new Error(JSON.stringify(data.error)));
    else resolve(data.result);
  }
};
function send(method, params = {}, sessionId) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function run() {
  const { targetInfos } = await send('Target.getTargets');
  const pageTarget = targetInfos.find((t) => t.type === 'page');
  const { sessionId } = await send('Target.attachToTarget', { targetId: pageTarget.targetId, flatten: true });
  const cdp = (method, params) => send(method, params, sessionId);

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: `${origin}/bench.html` });
  await new Promise((r) => setTimeout(r, 1500));

  const evalJs = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };

  await evalJs(`(() => {
    const ctx = {
      slots: { inject: () => () => {}, entries: () => [], register: () => () => {} },
      effect: (fn) => { window.__wskCleanup = fn(); },
    };
    window.__wskMod.factory((id) => window.__wskRequire(id)).apply(ctx);
    document.getElementById('dsh-whale-skin-trigger').click();
    return true;
  })()`);
  await new Promise((r) => setTimeout(r, 500));

  // Verify computed styles in Chromium: a declaration on body can mask a live root variable.
  const smoke = await evalJs(`(async () => {
    const panel = document.getElementById('dsh-whale-skin-panel');
    const input = panel.querySelector('input[aria-label="遮罩色调"]');
    const bg = new Image();
    bg.src = '/plugins/dsh-whale-skin/assets/background.webp';
    await bg.decode();
    const before = getComputedStyle(document.body, '::after').backgroundColor;
    const original = input.value;
    input.value = '#ac3456';
    input.dispatchEvent(new Event('input'));
    await new Promise(requestAnimationFrame);
    const after = getComputedStyle(document.body, '::after').backgroundColor;
    const paper = getComputedStyle(document.body).getPropertyValue('--wsk-paper').trim();
    input.value = original;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    return { before, after, paper, width: bg.naturalWidth };
  })()`);
  if (!smoke.width || smoke.paper !== '#ac3456' || smoke.before === smoke.after) {
    throw new Error('Wallpaper smoke test failed: ' + JSON.stringify(smoke));
  }
  console.log('Wallpaper smoke test passed:', smoke);
  if (process.argv.includes('--smoke')) {
    await evalJs('window.__wskCleanup()');
    return;
  }

  const rect = await evalJs(`(() => {
    const p = document.getElementById('dsh-whale-skin-panel');
    const r = p.getBoundingClientRect();
    p.scrollTop = 0;
    return { x: r.left + r.width / 2, y: r.top + Math.min(220, r.height / 2), top: r.top, h: r.height, sh: p.scrollHeight, open: p.dataset.open };
  })()`);
  console.log('panel rect:', JSON.stringify(rect));

  await evalJs(`(() => {
    const p = document.getElementById('dsh-whale-skin-panel');
    p.style.setProperty('max-height', '380px', 'important');
    return true;
  })()`);

  async function runScenario(name, cssTransformFnBody, busyWork, customWheelJs = '') {
    await evalJs(`(() => {
      window.__runSeq = (window.__runSeq || 0) + 1;
      const runId = window.__runSeq;
      const st = document.querySelector('style[data-dsh-whale-skin]');
      window.__origCss = window.__origCss || st.textContent;
      st.textContent = (function(css) { ${cssTransformFnBody} })(window.__origCss);
      const p = document.getElementById('dsh-whale-skin-panel');
      p.scrollTop = 0;
      const frames = [], dsSamples = [];
      let zeroRun = 0, stallCount = 0, stallFrames = 0, last = 0, prevTop = 0, lastMoveT = -9999, totalPx = 0;
      const tick = (t) => {
        if (runId !== window.__runSeq) return;
        const top = p.scrollTop;
        const ds = Math.abs(top - prevTop);
        prevTop = top;
        if (ds > 0.05) { lastMoveT = t; dsSamples.push(ds); zeroRun = 0; }
        else if (t - lastMoveT < 120) {
          zeroRun++;
          if (zeroRun === 2) stallCount++;
          if (zeroRun >= 2) stallFrames++;
        }
        if (last) { frames.push(t - last); totalPx += ds; }
        last = t;
        requestAnimationFrame(tick);
      };
      window.__live = { frames, dsSamples, get stallCount() { return stallCount; }, get totalPx() { return totalPx; } };
      requestAnimationFrame(tick);
      if (${busyWork}) {
        const bStart = performance.now();
        const busyLoop = () => {
          if (runId !== window.__runSeq || performance.now() - bStart > 6000) return;
          const end = performance.now() + 18;
          while (performance.now() < end) {}
          setTimeout(busyLoop, 18);
        };
        setTimeout(busyLoop, 18);
      }
      ${customWheelJs}
      return true;
    })()`);

    if (!customWheelJs) {
      const durationMs = 3600;
      const stepMs = 16;
      const steps = Math.floor(durationMs / stepMs);
      for (let i = 0; i < steps; i++) {
        const phase = Math.floor(i / 26) % 2 === 0 ? 1 : -1;
        await cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(rect.x), y: Math.round(rect.y), deltaX: 0, deltaY: phase * 24, pointerType: 'mouse' });
        await new Promise((r) => setTimeout(r, stepMs));
      }
    }
    await new Promise((r) => setTimeout(r, 300));
    const stats = await evalJs(`(() => {
      const r = window.__live;
      const q = (arr, p) => { const s = [...arr].sort((a,b)=>a-b); return +(s[Math.min(s.length - 1, Math.floor(s.length * p))] || 0).toFixed(2); };
      const avg = r.frames.reduce((a, b) => a + b, 0) / (r.frames.length || 1);
      return { avgMs: +avg.toFixed(2), p95ms: q(r.frames, 0.95), maxMs: +Math.max(0, ...r.frames).toFixed(1), over25ms: r.frames.filter((v) => v > 25).length, zeroRuns2f: r.stallCount, movedPx: Math.round(r.totalPx), pxP50: q(r.dsSamples, 0.5), pxP95: q(r.dsSamples, 0.95) };
    })()`);
    console.log(name.padEnd(40), JSON.stringify(stats));
    return stats;
  }

  await runScenario('1 current (idle main)', 'return css;', false);
  await runScenario('2 current + busy main (18ms/36ms)', 'return css;', true);
  await runScenario('3 no content-visibility + busy', "return css.replace(/content-visibility:\\s*auto;\\s*contain-intrinsic-size:\\s*auto\\s*46px;/g, '');", true);
  await runScenario('4 no will-change + busy', "return css.replace(/will-change:\\s*scroll-position;/g, '');", true);
  await runScenario('5 no transform on panel + busy', "return css.replace(/transform:\\s*translate3d\\(0,\\s*0,\\s*0\\);\\s*backface-visibility:\\s*hidden;/g, '');", true);
  await runScenario('6 simple :not() only + busy', "return css.replace(/#root :not\\(code, pre, kbd, samp, code \\*, pre \\*, kbd \\*, samp \\*, \\.katex, \\.katex \\*, \\[class\\*=\"monaco-\"\\], \\.monaco-editor \\*, \\.xterm \\*, \\[class\\*=\"iconfont\"\\], \\[class\\*=\"material-symbols\"\\]\\)/g, '#root :not(code, pre, kbd, samp, .katex, .monaco-editor, .xterm, [class*=\"iconfont\"], [class*=\"material-symbols\"])');", true);
  await runScenario('7 old panel css + busy', "return css.replace(/will-change:\\s*scroll-position;/g, '').replace(/content-visibility:\\s*auto;\\s*contain-intrinsic-size:\\s*auto\\s*46px;/g, '').replace(/scrollbar-gutter:\\s*stable;\\s*contain:\\s*layout\\s*style;/g, 'scrollbar-gutter: stable;').replace(/transform:\\s*translate3d\\(0,\\s*0,\\s*0\\);\\s*backface-visibility:\\s*hidden;/g, '');", true);

  const smoothWheel = `
   {
    const p = document.getElementById('dsh-whale-skin-panel');
    let target = 0, cur = 0, raf = 0;
    const maxS = () => p.scrollHeight - p.clientHeight;
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      if (!raf) cur = p.scrollTop;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? p.clientHeight : 1;
      target = Math.max(0, Math.min(maxS(), target + e.deltaY * unit * 0.9));
      if (!raf) {
        let lastT = performance.now();
        const step = (t) => {
          const dt = Math.min(64, t - lastT); lastT = t;
          const k = 1 - Math.exp(-dt / 58);
          cur += (target - cur) * k;
          if (Math.abs(target - cur) < 0.25) { cur = target; raf = 0; p.scrollTop = cur; return; }
          p.scrollTop = cur;
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }
    };
    window.__wCleanup = () => { window.removeEventListener('wheel', onWheel, true); if (raf) cancelAnimationFrame(raf); };
    window.addEventListener('wheel', onWheel, { capture: true, passive: false });
    const t0 = performance.now();
    const id = setInterval(() => {
      if (performance.now() - t0 > 3600) { clearInterval(id); return; }
      const phase = Math.floor((performance.now() - t0) / 450) % 2 === 0 ? 1 : -1;
      p.dispatchEvent(new WheelEvent('wheel', { deltaY: phase * 24, bubbles: true, cancelable: true }));
    }, 16);
   }
  `;
  await runScenario('8 custom JS smooth wheel (idle)', 'return css;', false, smoothWheel);
  await runScenario('9 custom JS smooth wheel + busy', 'return css;', true, smoothWheel);

  const streamDom = `
   {
    const conv = document.querySelector('[data-conversation-scroll]');
    let n = 0;
    const t0 = performance.now();
    const id = setInterval(() => {
      if (performance.now() - t0 > 3600) { clearInterval(id); return; }
      for (let i = 0; i < 40; i++) {
        const s = document.createElement('span');
        s.textContent = 'stream token ' + (n++);
        conv.querySelectorAll('p')[i % 120].appendChild(s);
        if (conv.querySelectorAll('p')[i % 120].childNodes.length > 40) conv.querySelectorAll('p')[i % 120].firstChild?.remove();
      }
    }, 40);
    window.__wCleanup = () => clearInterval(id);
   }
  `;
  await runScenario('10 new CSS + DOM streaming load', 'return css;', false, streamDom);
  await runScenario('11 old CSS + DOM streaming load', "return css.replace(/will-change:\\s*scroll-position;/g, '').replace(/content-visibility:\\s*auto;\\s*contain-intrinsic-size:\\s*auto\\s*46px;/g, '').replace(/scrollbar-gutter:\\s*stable;\\s*contain:\\s*layout\\s*style;/g, 'scrollbar-gutter: stable;').replace(/transform:\\s*translate3d\\(0,\\s*0,\\s*0\\);\\s*backface-visibility:\\s*hidden;/g, '');", false, streamDom);
}

try {
  await run();
} finally {
  ws.close();
  chrome.kill();
  server.close();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
