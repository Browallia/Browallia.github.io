import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import '../js/meta-values.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const origin = process.env.SITE_URL || 'http://127.0.0.1:8703';
const { api, catalogUrl, dateText, fromRelease } = NekoMetaValues;
const latest = `${api}/releases/latest`;
const key = 'neko.site.live-meta.v1';
const read = file => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url)));
const baseline = read('site-meta.json');
const catalog = read('catalog-snapshot.json');
const plugin = catalog.plugins[0];
const newId = 'demo-test-plugin';
const catalogBody = {
  ...catalog, plugins: [...catalog.plugins, {
    ...plugin, id: newId, download_url: plugin.download_url.replace(plugin.id, newId),
  }],
};
const updated = { version: 'v9.14.2', releaseDate: '2026-12-30', stars: 1250, pluginsCount: catalogBody.plugins.length };
updated.releaseUrl = `https://github.com/Browallia/neko-agent/releases/tag/${updated.version}`;
const release = {
  tag_name: updated.version, published_at: `${updated.releaseDate}T12:00:00Z`,
  html_url: updated.releaseUrl, draft: false, prerelease: false,
};
for (const invalid of [
  { ...release, draft: true }, { ...release, prerelease: true },
  { ...release, tag_name: 'v0.0.1', html_url: updated.releaseUrl.replace(updated.version, 'v0.0.1') },
  { ...release, published_at: '2026-02-31T01:00:00Z' },
]) assert.equal(fromRelease(invalid, baseline.version), null);
const browser = await chromium.launch();
const errors = [];

async function context(width, handler, storage) {
  const ctx = await browser.newContext({ viewport: { width, height: 840 },
    isMobile: width === 390, hasTouch: width === 390, locale: 'en-US' });
  ctx.on('page', page => {
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  });
  await ctx.addInitScript(({ handler, key, storage }) => {
    if (storage && /^https?:$/.test(location.protocol)) localStorage.setItem(key, JSON.stringify(storage));
    const intercept = Function('return (' + handler + ')')();
    const network = fetch.bind(window);
    window.metaRequests = [];
    window.fetch = (url, init) => {
      if (!/^https:\/\/(api\.github\.com|raw\.githubusercontent\.com)\//.test(url)) return network(url, init);
      const request = { url, etag: new Headers(init.headers).get('If-None-Match') };
      window.metaRequests.push(request);
      return intercept(request, init);
    };
  }, { handler: handler.toString(), key, storage });
  return ctx;
}

async function expectMeta(page, data, lang, shop = false) {
  await page.waitForFunction(({ data, formatted, date, shop }) => {
    const all = (attr, value) => {
      const nodes = [...document.querySelectorAll(`#site [data-neko-${attr}]`)];
      return nodes.length > 0 && nodes.every(node => node.textContent === value);
    };
    const links = [...document.querySelectorAll('#site [data-neko-release-url]')];
    return all('version', data.version) && all('plugins-count', String(data.pluginsCount)) &&
      links.length > 0 && links.every(link => link.href === data.releaseUrl) &&
      (shop || (all('stars', formatted) && all('release-date', date)));
  }, { data, formatted: data.stars ? new Intl.NumberFormat(lang).format(data.stars) : '',
    date: dateText(data.releaseDate, lang), shop });
  const pageType = shop ? 'plugins' : 'home';
  const path = `/assets/og-${pageType}-${lang}.jpg`;
  assert.equal(new URL(await page.locator('meta[property="og:image"]').getAttribute('content')).pathname, path);
  const dimensions = await page.evaluate(async path => {
    const image = new Image();
    image.src = path;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }, path);
  assert.deepEqual(dimensions, [1200, 630]);
}

try {
  for (const width of [1440, 390]) {
    const live = await browser.newContext({ viewport: { width, height: 840 }, isMobile: width === 390, hasTouch: width === 390 });
    const pageErrors = page => {
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    };
    live.on('page', pageErrors);
    const seen = [];
    let revalidate = false;
    for (const [url, json] of [[latest, release], [api, { stargazers_count: updated.stars }], [catalogUrl, catalogBody]]) {
      await live.route(url, async route => {
        const etag = route.request().headers()['if-none-match'];
        seen.push([url, etag]);
        const headers = { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag', etag: '"revision"' };
        if (revalidate && url !== catalogUrl) {
          assert.equal(etag, '"revision"');
          await route.fulfill({ status: 304, headers });
        } else await route.fulfill({ json, headers });
      });
    }
    const pageLive = await live.newPage();
    await pageLive.goto(origin + '/?lang=en');
    await expectMeta(pageLive, updated, 'en');
    await pageLive.locator('.topbar [data-lang="zh"]').click();
    await expectMeta(pageLive, updated, 'zh');
    assert.equal(new URL(pageLive.url()).pathname, '/zh.html');
    await pageLive.goto(origin + '/plugins/zh.html');
    await expectMeta(pageLive, updated, 'zh', true);
    await pageLive.locator(`[data-card="${newId}"]`).waitFor();
    await pageLive.locator('.topbar [data-lang="en"]').click();
    await expectMeta(pageLive, updated, 'en', true);
    assert.equal(seen.length, 3, 'navigation and language changes reuse the same cache');
    await pageLive.evaluate(key => {
      const cache = JSON.parse(localStorage.getItem(key));
      cache.release.until = cache.stars.until = Date.now() - 1;
      localStorage.setItem(key, JSON.stringify(cache));
    }, key);
    revalidate = true;
    await pageLive.goto(origin + '/?lang=zh');
    await expectMeta(pageLive, updated, 'zh');
    assert.equal(seen.length, 5);
    await live.close();
    console.log(`PASS ${width}px: release, stars, and catalog; language reinjection, share images, shared cache and 304`);
  }

  const blocked = await context(390, ({ url }) => {
    const status = url.endsWith('/latest') ? 403 : 503;
    return Promise.resolve(new Response(null, { status, headers: { 'Retry-After': '120' } }));
  });
  const page = await blocked.newPage();
  await page.goto(origin + '/?lang=zh');
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.blockedUntil > Date.now(), key);
  await expectMeta(page, baseline, 'zh');
  assert.equal(await page.evaluate(api => window.metaRequests.filter(r => r.url.startsWith(api)).length, api), 1);
  await page.reload();
  await expectMeta(page, baseline, 'zh');
  assert.equal(await page.evaluate(api => window.metaRequests.filter(r => r.url.startsWith(api)).length, api), 0);
  assert.equal(await page.evaluate(() => window.metaRequests.length), 1, 'catalog remains independent from GitHub rate limit');
  await blocked.close();

  const timedOut = await context(390, (request, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => {
      window.expired = (window.expired ?? 0) + 1;
      reject(signal.reason);
    }, { once: true });
  }));
  const slow = await timedOut.newPage();
  await slow.goto(origin + '/?lang=en');
  await slow.waitForFunction(() => window.expired === 3, null, { timeout: 9000 });
  await expectMeta(slow, baseline, 'en');
  await timedOut.close();

  const unsafe = await context(1440, ({ url }) => Promise.resolve(Response.json(
    url.endsWith('/latest') ? { tag_name: 'v9.9.9', published_at: '2026-02-31T00:00:00Z',
      html_url: 'javascript:alert(1)', draft: false, prerelease: false } :
      url.includes('api.github.com') ? { stargazers_count: '<svg onload=alert(1)>' } : { plugins: ['<script>'] },
  )), { release: { data: { ...updated, releaseUrl: 'javascript:alert(1)' }, until: Date.now() + 60_000 } });
  const invalid = await unsafe.newPage();
  await invalid.goto(origin + '/?lang=en');
  await invalid.waitForFunction(() => window.metaRequests.length === 3);
  await expectMeta(invalid, baseline, 'en');
  await unsafe.close();

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  for (const [path, lang, shop] of [['/', 'en', false], ['/zh.html', 'zh', false], ['/plugins/', 'en', true], ['/plugins/zh.html', 'zh', true]]) {
    const p = await noJs.newPage();
    await p.goto(origin + path);
    assert.equal(await p.locator('html').getAttribute('lang'), lang === 'zh' ? 'zh-CN' : 'en');
    assert.equal(new URL(await p.locator('meta[property="og:image"]').getAttribute('content')).pathname,
      `/assets/og-${shop ? 'plugins' : 'home'}-${lang}.jpg`);
    assert.equal(await p.locator('#site [data-neko-version]').first().textContent(), baseline.version);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS: rate limit, timeout, invalid payload and cache, static sharing without JavaScript, 0 console/page errors');
} finally {
  await browser.close();
}
