import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { DEMOS, demoAssets } from '../src/demos.mjs';
import { demoFixture } from './demo-fixtures.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const dist = resolve(process.env.NEKO_DIST || '../neko-agent/frontend/dist');
const mediaRoot = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://recording.neko.invalid';
const width = 1280, height = 720, fps = 30, seconds = 10;
const mime = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json',
};

async function loadScene(browser, lang, id, fixture) {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block',
    locale: lang === 'zh' ? 'zh-CN' : 'en-US' });
  page.setDefaultTimeout(1800);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.context().routeWebSocket('**/*', socket => socket.close());
  // Every request is fulfilled from fixtures, allowed static build files, or blocked.
  await page.context().route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    const path = url.pathname;
    if (path.startsWith('/api/')) {
      return route.fulfill({ json: fixture.handle(path, request.method(), request.postData() ? request.postDataJSON() : undefined) });
    }
    const relative = path === '/' ? '/index.html' : path;
    const file = resolve(dist, '.' + relative);
    if (!file.startsWith(dist + sep) || !mime[extname(file)] ||
        !/^\/(?:index\.html$|favicon\.png$|manifest\.webmanifest$|assets\/|icons\/)/.test(relative)) return route.abort();
    return route.fulfill({ body: await readFile(file), contentType: mime[extname(file)] });
  });
  await page.addInitScript((locale) => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('agentToken', 'fictional-demo');
    localStorage.setItem('neko.ui_locale', locale);
    const fetchStatic = window.fetch.bind(window);
    window.fetch = (input, options) => {
      if (new URL(input, location.href).pathname !== '/api/events') return fetchStatic(input, options);
      return Promise.resolve(new Response(new ReadableStream({ start(controller) {
        window.demoEvent = event => controller.enqueue(new TextEncoder().encode('data: ' + JSON.stringify(event) + '\n\n'));
      } }), { headers: { 'Content-Type': 'text/event-stream' } }));
    };

    // Track real canvas nodes for pointer targeting as the graph settles.
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    const arc = CanvasRenderingContext2D.prototype.arc;
    const label = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.matches('.wiki-graph-canvas')) { window.demoNodes = []; this.demoPoints = []; }
      return clear.apply(this, args);
    };
    CanvasRenderingContext2D.prototype.arc = function (x, y, radius, ...args) {
      this.demoPoints?.push({ x, y, radius });
      return arc.call(this, x, y, radius, ...args);
    };
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...args) {
      if (this.demoPoints?.length) {
        const center = x + this.measureText(text).width / 2;
        const candidates = this.demoPoints.filter(point => Math.abs(point.x - center) < 2);
        const point = candidates.find(point => Math.abs(point.y - y) < point.radius + 24);
        if (point) window.demoNodes.push({ text, ...point });
      }
      return label.call(this, text, x, y, ...args);
    };

    window.addEventListener('DOMContentLoaded', () => {
      const pointer = document.createElement('div');
      pointer.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;top:0;left:0;width:16px;height:16px;border:2px solid white;border-radius:100%;box-shadow:0 0 0 1px #135d57;background:#23988ca8;translate:-30px -30px';
      document.body.append(pointer);
      const place = ({ clientX, clientY, type, target }) => {
        pointer.hidden = clientX <= 2 && clientY <= 2;
        // Modal dialogs occupy the top layer.
        const layer = target.closest?.('dialog[open]') || document.body;
        if (pointer.parentNode !== layer) layer.append(pointer);
        pointer.style.translate = `${clientX - 8}px ${clientY - 8}px`;
        if (type === 'pointerdown') pointer.animate([{ scale: 1 }, { scale: 1.8, opacity: 0.5 }, { scale: 1 }], 320);
      };
      for (const event of ['pointermove', 'pointerdown']) document.addEventListener(event, place, true);
    });
  }, lang === 'zh' ? 'zh-CN' : 'en');
  await page.goto(origin + (id === 'wiki-graph' ? '/#wiki/graph?space=lantern' : '/'));
  await page.waitForFunction(locale => document.documentElement.lang === locale, lang === 'zh' ? 'zh-CN' : 'en');
  await page.evaluate(() => document.fonts.ready);
  return { page, errors };
}

async function setupScene(page, id, { t, requests, revealDecision }) {
  const loc = selector => page.locator(selector);
  async function point(target) {
    const box = await target.boundingBox();
    assert.ok(box);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  }
  async function click(target) {
    await target.waitFor();
    await point(target);
    await target.click();
  }

  if (id === 'main-chat') {
    const composer = loc('.composer textarea[aria-label]');
    await loc('#turn1').waitFor();
    return async at => {
      await at(500); await click(composer);
      await composer.pressSequentially(t.prompt, { delay: 10 });
      await at(1750); await click(loc('.composer button.send'));
      await loc('#turn2').getByText(t.reply).waitFor();
      await loc('#turn2 .subtask-bar').waitFor();
      const capsule = loc('#turn2 .memory-capsule');
      await at(2850); await click(capsule.locator('summary'));
      await at(3550); await click(capsule.locator('.memory-row-toggle').first());
      await capsule.locator('blockquote').getByText(t.history).waitFor();
      await at(5350); await click(capsule.locator('summary'));
      await at(5850); await page.evaluate(event => window.demoEvent(event), revealDecision());
      await at(6250); await click(loc('#decision-2 [role=radio]').first());
      await at(7250); await click(loc('#decision-2 .dc-inline-confirm'));
      await loc('#turn2 .dc-receipt').waitFor();
      assert.equal(requests[0].text, t.prompt);
      assert.equal(requests[1].decision_reply.answers[0].option_id, 'keep');
    };
  }

  if (id === 'wiki-graph') {
    const canvas = loc('.wiki-graph-canvas');
    await canvas.waitFor();
    const node = () => page.evaluate(title => window.demoNodes?.find(item => item.text === title), t.titles[0]);
    await page.waitForFunction(title => window.demoNodes?.some(item => item.text === title), t.titles[0]);
    return async at => {
      await at(800);
      const canvasBox = await canvas.boundingBox();
      const { x, y } = await node();
      await page.mouse.move(canvasBox.x + x, canvasBox.y + y, { steps: 20 });
      await at(1900);
      const current = await node() ?? { x, y };
      await page.mouse.click(canvasBox.x + current.x, canvasBox.y + current.y);
      await loc('.wiki-graph-preview').getByRole('heading', { name: t.titles[0] }).waitFor();
      await at(3750); await click(loc('.wiki-preview-actions .primary'));
      await loc('.wiki-paper').getByRole('heading', { name: t.titles[0], exact: true }).waitFor();
      await at(5450);
      const content = loc('.wiki-paper');
      const box = await content.boundingBox();
      await page.mouse.move(box.x + box.width * 0.6, Math.min(box.y + 300, 680), { steps: 16 });
      await page.mouse.wheel(0, 360);
      await at(6950);
      const inspector = loc('.wiki-columns > .wiki-inspector');
      const source = inspector.locator('.wiki-sources li').filter({ hasText: t.source });
      await point(inspector.locator('.wiki-toc'));
      await page.mouse.wheel(0, 480);
      await source.scrollIntoViewIfNeeded();
      await point(source);
      await source.locator('button').waitFor();
    };
  }

  await click(loc('.active-tasks-pill'));
  const board = loc('.subtask-board-drawer');
  await board.locator('.board-track').waitFor();
  const row = id => board.locator('.board-row').filter({ has: page.getByText(`#${id}`, { exact: true }) });
  await page.mouse.move(2, 2);
  return async at => {
    await at(800); await click(row(11).locator('.board-report-action'));
    await loc('.subtask-report-viewer').getByRole('heading', { name: t.report }).waitFor();
    await at(2550); await page.keyboard.press('Escape');
    await at(3100); await click(row(12).locator('.subtask-bar'));
    const drawer = loc('dialog.execution[open]');
    await drawer.waitFor();
    await at(4300); await click(drawer.locator('.exec-step-row').filter({ hasText: t.build }));
    const input = drawer.locator('.exec-input-row textarea');
    const send = drawer.locator('.exec-send-btn');
    const messages = drawer.locator('.exec-msg-bubble.user');
    await at(4800); await input.focus();
    await input.pressSequentially(t.queuedFollow, { delay: 12 });
    await at(5500); await click(send);
    await messages.getByText(t.queuedFollow, { exact: true }).waitFor();
    await at(6350); await click(drawer.locator('.exec-mode-pill.steer'));
    await input.pressSequentially(t.follow, { delay: 12 });
    await at(7250); await click(send);
    await messages.getByText(t.follow, { exact: true }).waitFor();
    assert.deepEqual(requests, [{ mode: 'queue', content: t.queuedFollow }, { mode: 'steer', content: t.follow }]);
  };
}

function encode(directory, scene, lang) {
  const ffmpeg = process.env.FFMPEG || 'ffmpeg';
  const input = join(directory, '%03d.png');
  const opening = join(directory, 'opening.png');
  const transition = '[0:v]format=yuv420p[main];[1:v]format=yuva420p,fade=t=in:st=9.4:d=0.55:alpha=1[reset];[main][reset]overlay';
  const vp9Quality = scene.id === 'subtask-board' && lang === 'zh' ? '12' : '14';
  for (const { src } of demoAssets(scene, lang).sources) {
    const codec = src.endsWith('.webm')
      ? ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', vp9Quality, '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4']
      : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '11', '-movflags', '+faststart'];
    execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(fps), '-i', input,
      '-loop', '1', '-framerate', String(fps), '-i', opening, '-filter_complex', transition,
      '-frames:v', String(fps * seconds), '-an', ...codec, join(mediaRoot, src)], { stdio: 'inherit' });
  }
}

async function record(page, action, directory) {
  const opening = await page.screenshot();
  await writeFile(join(directory, 'opening.png'), opening);
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ data, time: metadata.timestamp * 1000 });
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: width, maxHeight: height });
  const start = Date.now();
  const at = time => wait(Math.max(0, start + time - Date.now()));
  try {
    await action(at);
    assert.ok(Date.now() - start < 9400, 'scene actions must finish before the loop transition');
    await at(10000);
  } finally {
    await cdp.send('Page.stopScreencast');
    await cdp.detach();
  }
  let next = 0, previous = 'opening.png';
  for (let frame = 0; frame < fps * seconds; frame++) {
    const time = start + frame * 1000 / fps;
    const name = String(frame).padStart(3, '0') + '.png';
    const first = next;
    while (frames[next]?.time <= time) next++;
    if (next > first) {
      await writeFile(join(directory, name), Buffer.from(frames[next - 1].data, 'base64'));
      previous = name;
    } else await symlink(previous, join(directory, name));
  }
}

const browser = await chromium.launch();
const scratch = await mkdtemp(join(tmpdir(), 'neko-demo-record-'));
try {
  for (const lang of ['en', 'zh']) {
    for (const scene of DEMOS) {
      if (process.env.DEMO_ONLY && !`${scene.id}-${lang}`.includes(process.env.DEMO_ONLY)) continue;
      const directory = join(scratch, `${scene.id}-${lang}`);
      await mkdir(directory);
      const fixture = demoFixture(lang, scene.id);
      const { page, errors } = await loadScene(browser, lang, scene.id, fixture);
      try {
        const action = await setupScene(page, scene.id, fixture);
        if (process.env.DEMO_DEBUG) await action(async () => {});
        else await record(page, action, directory);
        assert.deepEqual(errors, []);
      } catch (error) {
        await page.screenshot({ path: join(tmpdir(), 'neko-demo-record-error.png') });
        throw error;
      } finally {
        await page.close();
      }
      if (!process.env.DEMO_DEBUG) encode(directory, scene, lang);
      console.log(`${scene.id}-${lang}`);
    }
  }
} finally {
  await browser.close();
  await rm(scratch, { recursive: true, force: true });
}
