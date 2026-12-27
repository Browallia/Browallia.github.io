import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const origin = process.env.SITE_URL || 'http://127.0.0.1:8703';
const screenshots = process.env.SCREENSHOTS_DIR;
const snapshot = JSON.parse(readFileSync(new URL('../data/catalog-snapshot.json', import.meta.url)));
const catalog = 'https://raw.githubusercontent.com/Browallia/neko-plugins/main/catalog.json';
const registry = 'https://raw.githubusercontent.com/Browallia/neko-plugins/main/registry.json';
const browser = await chromium.launch();
const errors = [];
const widthContext = [320, 768, 1024];
let checks = 0;

async function context(width, locale = 'en-US') {
  const mobile = width < 500;
  const ctx = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 },
    locale, isMobile: mobile, hasTouch: mobile, permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  ctx.on('page', (p) => {
    p.on('pageerror', (err) => errors.push(err.message));
    p.on('response', (res) => { if (res.status() >= 400 && res.url().startsWith(origin)) errors.push(`${res.status()} ${res.url()}`); });
    p.on('requestfailed', (req) => { if (req.url().startsWith(origin) && req.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(`${req.failure()?.errorText} ${req.url()}`); });
    p.on('console', (msg) => { if (msg.type() === 'error' && msg.location().url !== catalog) errors.push(msg.text()); });
  });
  return ctx;
}
async function widthOK(p, label) {
  const sizes = await p.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(sizes.scroll <= sizes.inner, `${label}: ${JSON.stringify(sizes)}`);
  checks++;
}
async function capture(p, name) {
  if (!screenshots) return;
  mkdirSync(screenshots, { recursive: true });
  await p.screenshot({ path: join(screenshots, `${name}.png`), fullPage: !name.startsWith('shop-390-') });
}
async function copy(p, button, expected) {
  await button.click();
  await p.waitForFunction(() => ['Copied', '已复制'].includes(document.querySelector('#announce').textContent));
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), expected);
}
async function language(p, value, target = '.topbar') {
  await p.locator(`${target} [data-lang=${value}]`).click();
  assert.equal(await p.locator('html').getAttribute('lang'), value === 'zh' ? 'zh-CN' : 'en');
  assert.equal(new URL(p.url()).searchParams.get('lang'), value);
  assert.match(await p.title(), value === 'zh' ? /自部署|喵喵/ : /Self-hosted|Bazaar/);
}

try {
  for (const width of [1440, 390]) {
    const isMobile = width === 390;
    const ctx = await context(width, 'zh-CN');
    await ctx.route(catalog, (route) => route.abort());
    const p = await ctx.newPage();
    await p.goto(`${origin}/`);
    assert.equal(await p.locator('html').getAttribute('lang'), 'zh-CN');
    for (const lang of ['zh', 'en']) {
      await language(p, lang);
      await widthOK(p, `home-${width}-${lang}`);
      assert.match(await p.locator('.stage-img').getAttribute('src'), lang === 'zh' ? /hero-showcase\.webp$/ : /hero-showcase-en\.webp$/);
      await capture(p, `home-${width}-${lang}`);
    }
    for (const [i, image] of ['hero-showcase', 'tide-wiki-graph', 'tide-subtask-board'].entries()) {
      await p.locator(`[data-view="${i}"]`).click();
      assert.equal(await p.locator('.stage-img').getAttribute('src'), `assets/${image}-en.webp`);
      await p.locator('.stage-img').evaluate((img) => img.decode());
    }
    for (const i of [0, 1, 2]) {
      await p.locator(`[data-install="${i}"]`).click();
      const panel = p.locator(`#install-panel-${i}`);
      assert.equal(await p.locator('[role=tabpanel]:visible').count(), 1);
      await copy(p, panel.locator('button'), await panel.locator('code').textContent());
      await widthOK(p, `install-${width}-${i}`);
    }
    const faq = p.locator('[data-faq="0"]');
    await faq.locator('summary').click();
    assert.equal(await faq.getAttribute('open'), '');
    await language(p, 'zh');
    assert.equal(await p.locator('[data-install="2"]').getAttribute('aria-selected'), 'true');
    assert.match(await p.locator('.stage-img').getAttribute('src'), /tide-subtask-board\.webp$/);
    assert.equal(await faq.getAttribute('open'), '');
    await faq.locator('summary').click();
    assert.equal(await faq.getAttribute('open'), null);
    await p.locator('.hero-actions a[href="plugins/"]').click();
    assert.equal(await p.locator('html').getAttribute('lang'), 'zh-CN');
    const search = p.locator('[data-search]');
    const inspector = isMobile ? '[data-dialog=sheet]' : '.inspector';
    assert.equal(await p.locator('.pcard').count(), 6);
    assert.equal(await p.locator('.pcard-meta').filter({ hasText: '↓' }).count(), 0);
    await widthOK(p, `shop-${width}-zh`);
    if (isMobile) await p.locator('[data-pick]').first().click();
    await capture(p, `shop-${width}-zh`);
    await language(p, 'en', isMobile ? '[data-dialog=sheet]' : '.topbar');
    await widthOK(p, `shop-${width}-en`);
    await capture(p, `shop-${width}-en`);
    if (isMobile) await p.keyboard.press('Escape');
    await search.fill('webdav');
    assert.equal(await p.locator('.pcard').count(), 1);
    await search.fill('contributors');
    assert.equal(await p.locator('.pcard').count(), 6);
    await p.locator('[data-category="4"]').click();
    assert.equal(await p.locator('.pcard').count(), 2);
    await search.fill('briefing');
    assert.equal(await p.locator('.pcard').count(), 1);
    const devId = 'neko-plugin-dev-projects';
    await p.locator(`[data-install-plugin="${devId}"]`).click();
    assert.match(await p.locator(`${inspector} .ins-head h2`).textContent(), /Dev Projects/);
    await language(p, 'zh', isMobile ? '[data-dialog=sheet]' : '.topbar');
    assert.equal(await search.inputValue(), 'briefing');
    assert.equal(await p.locator('[data-category="4"]').getAttribute('aria-pressed'), 'true');
    assert.match(await p.locator(`${inspector} .ins-head h2`).textContent(), /研发项目/);
    await p.locator(`${inspector} .package-info summary`).click();
    assert.match(await p.locator(`${inspector} .package-info dd`).last().textContent(), /^[a-f0-9]{64}$/);
    await p.locator(`${inspector} [data-instructions]`).click();
    await copy(p, p.locator('[data-copy-source]'), registry);
    await p.keyboard.press('Escape');
    await p.locator(`${inspector} .ins-cta`).click();
    const device = p.locator('[data-dialog=devices]');
    const save = device.locator('[type=submit]');
    for (const bad of ['javascript:alert(1)', 'http://user:pass@127.0.0.1:8000', 'data:text/html,x', 'https://example.org/#']) {
      await device.locator('[name=url]').fill(bad);
      await save.click();
      assert.equal(await device.locator('[data-device-error]').isVisible(), true);
      assert.equal(await p.locator('[data-import]').count(), 0);
    }
    const firstUrl = `${origin}/neko`; // intercepted loopback fixture for top-frame navigation
    for (const [deviceUrl, label] of [[firstUrl, 'Loopback'], ['https://neko.example.test/base/', 'VPN']]) {
      if (!await device.isVisible()) await p.locator(`${inspector} .target-val`).click();
      await device.locator('[name=url]').fill(deviceUrl);
      await device.locator('[name=label]').fill(label);
      await save.click();
    }
    assert.equal(await p.locator(`${inspector} [data-import]`).getAttribute('href'), `https://neko.example.test/base/#plugins/import?source=official&id=${devId}`);
    await p.locator(`${inspector} .target-val`).click();
    assert.equal(await device.locator('[data-device-index]').count(), 2);
    await device.locator('[data-device-index="0"]').click();
    const importLink = `${firstUrl}/#plugins/import?source=official&id=${devId}`;
    assert.equal(await p.locator(`${inspector} [data-import]`).getAttribute('href'), importLink);
    await widthOK(p, `shop-${width}-device`);
    await ctx.route(`${firstUrl}/`, (r) => r.fulfill({ contentType: 'text/html', body: '<title>Test Neko target</title>' }));
    await p.locator(`${inspector} [data-import]`).click();
    await p.waitForURL(importLink);
    await p.goto(`${origin}/plugins/?lang=en`);
    assert.equal(await p.locator('html').getAttribute('lang'), 'en'); // URL wins over saved zh
    await p.locator('.neko-status').click();
    assert.equal(await device.locator('[data-device-index]').count(), 2); // persisted
    await device.locator('[data-clear-devices]').click();
    assert.equal(await device.locator('[data-device-index]').count(), 0);
    assert.equal(await p.evaluate(() => localStorage.getItem('neko.site.devices.v1')), null);
    await p.keyboard.press('Escape');
    await search.fill('nonexistent-plugin');
    assert.equal(await p.locator('.pcard').count(), 0);
    console.log(`${width}px: bilingual homepage, all 3 views/tabs, real clipboard, FAQ, catalog filters/detail, HTTP(S) guard, 2 devices, top-level deep link, no overflow`);
    await ctx.close();
  }

  const ctx = await context(1440, 'fr-FR');
  // A delayed response proves the snapshot is rendered before remote enrichment.
  let respond;
  const release = new Promise((resolve) => { respond = resolve; });
  await ctx.route(catalog, async (r) => {
    await release;
    await r.fulfill({ json: { plugins: snapshot.plugins.map((p, i) => ({ ...p, downloads: [1400, 0, null, -1, 6.5, '99'][i] })) } });
  });
  const p = await ctx.newPage();
  await p.goto(`${origin}/plugins/`);
  assert.equal(await p.locator('html').getAttribute('lang'), 'en');
  assert.equal(await p.locator('.pcard').count(), 6);
  assert.equal(await p.locator('.pcard-meta').filter({ hasText: '↓' }).count(), 0);
  respond();
  await p.locator('.pcard-meta').filter({ hasText: '↓ 1.4k' }).waitFor();
  assert.equal(await p.locator('.pcard-meta').filter({ hasText: '↓' }).count(), 1);
  await p.evaluate((data) => {
    const candidate = { ...data[0], version: '9.0.0', download_url: `dist/${data[0].id}-9.0.0.tar.gz`,
      name: { en: '<img src=x onerror=alert(1)>', zh: '示例' } };
    const view = globalThis.CatalogView;
    const refreshed = view.reconcile({ plugins: [candidate] }, data);
    if (!refreshed[0].remote || refreshed[0].version !== '9.0.0') throw Error('Valid metadata update rejected');
    if (view.cards(refreshed, '', 'en', { install: 'Install' }).includes('<img src=x')) throw Error('Remote markup unescaped');
    if (view.reconcile({ plugins: [{ ...candidate, permissions: undefined }] }, data)) throw Error('Incomplete release accepted');
  }, snapshot.plugins);
  await ctx.close();
  const clockCtx = await context(1440);
  const clockPage = await clockCtx.newPage({});
  await clockPage.emulateMedia({ reducedMotion: 'no-preference' });
  await clockPage.clock.install();
  await clockPage.goto(`${origin}/`);
  await clockPage.clock.runFor(10050);
  assert.equal(await clockPage.locator('[data-view="1"]').getAttribute('aria-pressed'), 'true');
  await clockPage.locator('[data-cycle]').click();
  await clockPage.clock.runFor(10050);
  assert.equal(await clockPage.locator('[data-view="1"]').getAttribute('aria-pressed'), 'true');
  await clockCtx.close();
  const smoke = await context(1024);
  await smoke.route(catalog, (r) => r.abort());
  const local = await smoke.newPage();
  for (const width of widthContext) {
    await local.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/plugins/']) for (const lang of ['en', 'zh']) {
      await local.goto(`${origin}${path}?lang=${lang}`);
      await widthOK(local, `${path} ${width} ${lang}`);
      if (lang === 'en') assert.doesNotMatch((await local.locator('#site').innerText()).replaceAll('中', ''), /[\u3400-\u9fff]/u);
    }
  }
  await local.goto(`${pathToFileURL(join(process.cwd(), 'index.html')).href}?lang=zh`);
  await local.locator('[data-view="1"]').click();
  await local.locator('.stage-img').evaluate((img) => img.decode());
  await local.locator('.hero-actions a').last().click();
  assert.equal(await local.locator('.pcard').count(), 6);
  assert.equal(await local.locator('html').getAttribute('lang'), 'zh-CN');
  await smoke.close();
  assert.deepEqual(errors, []);
  console.log(`PASS: ${checks} width checks, fetch failure + delayed enrichment, download-count rules, 10s playback/pause, 0 console/page errors (except expected raw GitHub fallback), 0 local resource errors.`);
} finally {
  await browser.close();
}
