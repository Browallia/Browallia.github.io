import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
export const width = 1280, height = 720;
const origin = new URL(process.env.NEKO_ORIGIN || 'http://127.0.0.1:8721').origin;
assert.match(origin, /^http:\/\/127\.0\.0\.1:[0-9]+$/, 'Use a dedicated loopback Neko instance');

export async function loadScene(browser, lang, id, fixture, { mobile = false, pointer = false } = {}) {
  const locale = lang === 'zh' ? 'zh-CN' : 'en';
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 780 } : { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', locale,
  });
  page.setDefaultTimeout(4000);
  const response = await page.request.get(origin + '/api/version');
  assert.ok(response.ok(), 'The isolated Neko instance must answer /api/version');
  const version = await response.json();
  assert.equal(version.current_version, '1.8.2');
  const settings = await page.request.patch(origin + '/api/settings', {
    data: { ui_locale: locale, reply_language: locale },
  });
  assert.ok(settings.ok(), 'Could not set the capture language on the isolated Neko instance');
  const saved = await page.request.get(origin + '/api/settings');
  assert.equal((await saved.json()).ui_locale, locale);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.context().routeWebSocket('**/*', socket => socket.close());
  await page.context().route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.startsWith('/api/') && url.pathname !== '/api/version') {
      return route.fulfill({ json: fixture.handle(url.pathname, request.method(),
        request.method() === 'POST' && request.postData() ? request.postDataJSON() : undefined) });
    }
    return route.continue();
  });
  await page.addInitScript(({ locale, palette, pointer }) => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('palette', palette);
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

    if (pointer) window.addEventListener('DOMContentLoaded', () => {
      const pointer = document.createElement('div');
      pointer.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;top:0;left:0;width:16px;height:16px;border:2px solid white;border-radius:100%;box-shadow:0 0 0 1px #173ea4;background:#2558e6cc;translate:-30px -30px';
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
  }, { locale, palette: process.env.NEKO_PALETTE || 'ink', pointer });
  await page.goto(origin + (id === 'wiki-graph' ? '/#wiki/graph?space=lantern' : '/'));
  await page.waitForFunction(locale => document.documentElement.lang === locale, lang === 'zh' ? 'zh-CN' : 'en');
  await page.evaluate(() => document.fonts.ready);
  return { page, errors };
}
