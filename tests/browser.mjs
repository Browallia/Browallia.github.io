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
const upstream = process.env.UPSTREAM_CATALOG ? JSON.parse(readFileSync(process.env.UPSTREAM_CATALOG)) :
  { catalog_version: snapshot.catalog_version, default_locale: snapshot.default_locale, plugins: snapshot.plugins };
const cacheKey = 'neko.site.live-meta.v1';
const catalog = 'https://raw.githubusercontent.com/Browallia/neko-plugins/main/catalog.json';
const registry = 'https://raw.githubusercontent.com/Browallia/neko-plugins/main/registry.json';
const docs = {
  zh: 'https://github.com/Browallia/neko-agent/blob/main/README.zh-CN.md',
  en: 'https://github.com/Browallia/neko-agent/blob/main/README.md',
};
const shopSub = {
  zh: 'Neko 官方插件与主题市场。在这里找到适合你的扩展，再到自己电脑上的 Neko 确认安装。',
  en: 'The official plugin and theme directory for Neko. Find an add-on you like and confirm the installation in Neko on your computer.',
};
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROME ? { executablePath: process.env.PLAYWRIGHT_CHROME } : {});
const errors = [];
const widthContext = [320, 768, 1024];
let checks = 0;

async function context(width, locale = 'en-US') {
  const mobile = width < 500;
  const ctx = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 },
    locale, isMobile: mobile, hasTouch: mobile, permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  await ctx.route('https://api.github.com/**', route => route.fulfill({ status: 200, json: {} }));
  ctx.on('page', (p) => {
    p.on('pageerror', (err) => errors.push(err.message));
    p.on('response', (res) => { if (res.status() >= 400 && res.url().startsWith(origin)) errors.push(`${res.status()} ${res.url()}`); });
    p.on('requestfailed', (req) => { if (req.url().startsWith(origin) && req.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(`${req.failure()?.errorText} ${req.url()}`); });
    p.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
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
  assert.match(await p.title(), value === 'zh' ? /AI 助手|喵喵/ : /Self-hosted|Bazaar/);
}

try {
  for (const width of [1440, 390]) {
    const isMobile = width === 390;
    const ctx = await context(width, 'zh-CN');
    await ctx.addInitScript((url) => {
      const fetchPage = globalThis.fetch.bind(globalThis);
      globalThis.fetch = (resource, options) => {
        if (resource !== url) return fetchPage(resource, options);
        globalThis.catalogFetchFailed = true;
        return Promise.reject(new TypeError('Simulated offline catalog fetch'));
      };
    }, catalog);
    const p = await ctx.newPage();
    await p.goto(`${origin}/`);
    assert.equal(await p.locator('html').getAttribute('lang'), 'zh-CN');
    assert.equal(await p.locator('meta[name="twitter:card"]').getAttribute('content'), 'summary_large_image');
    for (const lang of ['zh', 'en']) {
      await language(p, lang);
      assert.equal(await p.locator('.topbar nav a').nth(2).getAttribute('href'), docs[lang]);
      assert.equal(await p.locator('[data-faq="0"] a').getAttribute('href'), `${docs[lang]}#${lang === 'zh' ? '核心特性' : 'features'}`);
      assert.equal(await p.locator('[data-faq="1"] a').getAttribute('href'), `${docs[lang]}#${lang === 'zh' ? '分层记忆与-living-wiki' : 'layered-memory--living-wiki'}`);
      await widthOK(p, `home-${width}-${lang}`);
      assert.equal(await p.locator('[data-panel="0"]').isVisible(), true);
      assert.equal(await p.locator('[data-panel="1"]').isVisible(), false);
      const image = new URL(await p.locator('meta[property="og:image"]').getAttribute('content'));
      assert.equal(image.pathname, `/assets/og-home-${lang}.jpg`);
      const social = await ctx.request.get(`${origin}${image.pathname}`);
      assert.equal(social.headers()['content-type'], 'image/jpeg');
      assert.equal((await social.body()).subarray(0, 3).toString('hex'), 'ffd8ff');
      await capture(p, `home-${width}-${lang}`);
    }
    for (const i of [0, 1, 2, 3]) {
      await p.locator(`[data-view="${i}"]`).click();
      assert.equal(await p.locator(`[data-view="${i}"]`).getAttribute('aria-selected'), 'true');
      assert.equal(await p.locator(`[data-panel="${i}"]`).isVisible(), true);
      await widthOK(p, `stage-${width}-${i}`);
    }
    for (const i of [0, 1, 2, 3]) {
      await p.locator(`[data-install="${i}"]`).click();
      const panel = p.locator(`#install-panel-${i}`);
      assert.equal(await p.locator('#quick-start [role=tabpanel]:visible').count(), 1);
      await copy(p, panel.locator('button'), await panel.locator('code').textContent());
      await widthOK(p, `install-${width}-${i}`);
    }
    const faq = p.locator('[data-faq="0"]');
    await faq.locator('summary').click();
    assert.equal(await faq.getAttribute('open'), '');
    await language(p, 'zh');
    assert.equal(await p.locator('[data-install="3"]').getAttribute('aria-selected'), 'true');
    assert.equal(await p.locator('[data-view="3"]').getAttribute('aria-selected'), 'true');
    assert.equal(await p.locator('[data-panel="3"]').isVisible(), true);
    assert.equal(await faq.getAttribute('open'), '');
    await faq.locator('summary').click();
    assert.equal(await faq.getAttribute('open'), null);
    await p.locator('.hero-actions a[href="plugins/"]').click();
    assert.equal(await p.locator('html').getAttribute('lang'), 'zh-CN');
    assert.equal(await p.evaluate(() => globalThis.catalogFetchFailed), true);
    const search = p.locator('[data-search]');
    const inspector = isMobile ? '[data-dialog=sheet]' : '.inspector';
    assert.equal(await p.locator('.pcard').count(), snapshot.plugins.length);
    assert.equal(await p.locator('.topbar nav a').nth(2).getAttribute('href'), docs.zh);
    assert.equal(await p.locator('.shop-header-top p').textContent(), shopSub.zh);
    assert.equal(await p.locator('.pcard-meta').filter({ hasText: '↓' }).count(), 0);
    await widthOK(p, `shop-${width}-zh`);
    if (isMobile) await p.locator('[data-pick]').first().click();
    await capture(p, `shop-${width}-zh`);
    await language(p, 'en', isMobile ? '[data-dialog=sheet]' : '.topbar');
    assert.equal(await p.locator('.topbar nav a').nth(2).getAttribute('href'), docs.en);
    assert.equal(await p.locator('.shop-header-top p').textContent(), shopSub.en);
    await widthOK(p, `shop-${width}-en`);
    await capture(p, `shop-${width}-en`);
    if (isMobile) await p.keyboard.press('Escape');
    await search.fill('webdav');
    assert.equal(await p.locator('.pcard').count(), 1);
    await search.fill('contributors');
    assert.equal(await p.locator('.pcard').count(), snapshot.plugins.length);
    await p.locator('[data-category="4"]').click();
    assert.equal(await p.locator('.pcard').count(), snapshot.plugins.filter(plugin => plugin.category === 'models-dev').length);
    await search.fill('briefing');
    assert.equal(await p.locator('.pcard').count(), 1);
    const devId = 'neko-plugin-dev-projects';
    await p.locator(`[data-install-plugin="${devId}"]`).click();
    assert.match(await p.locator(`${inspector} .ins-head h2`).textContent(), /Dev(?:elopment)? Projects/);
    await language(p, 'zh', isMobile ? '[data-dialog=sheet]' : '.topbar');
    assert.equal(await search.inputValue(), 'briefing');
    assert.equal(await p.locator('[data-category="4"]').getAttribute('aria-pressed'), 'true');
    assert.match(await p.locator(`${inspector} .ins-head h2`).textContent(), /研发项目/);
    await p.locator(`${inspector} .package-info summary`).click();
    assert.match(await p.locator(`${inspector} .package-info dd`).last().textContent(), /^[a-f0-9]{64}$/);
    await p.locator(`${inspector} [data-instructions]`).click();
    await p.locator('[data-dialog=instructions] details summary').click();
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
    assert.equal(await p.locator(`${inspector} .package-info`).getAttribute('open'), '');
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

  const source = upstream.plugins.find((p) => p.id === 'neko-plugin-apple-health');
  const newId = `catalog-${'x'.repeat(40)}`;
  function release(plugin, id, version, sha256, downloads, names) {
    const download_url = new URL(`dist/${encodeURIComponent(`${id}-${version}.tar.gz`)}`, catalog).href;
    const i18n = Object.fromEntries(Object.entries(plugin.i18n).map(([locale, fields]) => [locale, {
      ...fields, name: names[locale], version, sha256, download_url, downloads,
      docs_url: fields.docs_url.replaceAll(plugin.id, id),
      readme_url: fields.readme_url.replaceAll(plugin.id, id),
      source_url: fields.source_url.replaceAll(plugin.id, id),
    }]));
    return { id, ...i18n['zh-CN'], i18n };
  }
  const upgraded = release(source, source.id, '0.7.4-rc.1+build.2', 'a'.repeat(64), 1400,
    { 'zh-CN': '苹果健康同步新版', en: 'Apple Health Sync Update' });
  const names = { 'zh-CN': '新增目录插件', en: 'New Catalog Plugin <img src=x onerror=alert(1)>' };
  const added = release(source, newId, '1.0.0', 'b'.repeat(64), 0, names);
  const invalidIds = [`${newId}x`, 'ab'].map((id) => release(source, id, added.version, added.sha256, 0, names));
  const changed = { ...upstream, plugins: [...upstream.plugins.map((plugin, i) => plugin.id === upgraded.id ? upgraded :
    { ...plugin, downloads: [null, -1, 6.5, '99'][i % 4] }), added] };
  for (const width of [1440, 390]) {
    const mobile = width === 390;
    const ctx = await context(width, 'fr-FR');
    const inspector = mobile ? '[data-dialog=sheet]' : '.inspector';
    let remote = upstream;
    let releaseRequest;
    await ctx.route(catalog, async (route) => {
      if (releaseRequest) await releaseRequest;
      await route.fulfill({ json: remote });
    });
    const p = await ctx.newPage();
    await p.goto(`${origin}/plugins/`);
    if (mobile) await p.locator(`[data-pick="${source.id}"]`).click();
    await p.locator(`${inspector} .ins-sec-title`).filter({ hasText: 'Permissions this plugin needs' }).waitFor();
    assert.equal(await p.locator('.pcard').count(), upstream.plugins.length);
    assert.match(await p.locator(`${inspector} .perm-list`).innerText(), /Read and save the plugin’s own connection keys/);
    assert.equal(await p.locator(`${inspector} .package-info a`).first().isVisible(), false);

    remote = changed;
    await p.evaluate(key => localStorage.removeItem(key), cacheKey);
    let respond;
    releaseRequest = new Promise((resolve) => { respond = resolve; });
    await p.reload();
    assert.equal(await p.locator('.pcard').count(), snapshot.plugins.length);
    assert.equal(await p.locator('.pcard-meta').filter({ hasText: '↓' }).count(), 0);
    if (mobile) await p.locator(`[data-pick="${source.id}"]`).click();
    const details = p.locator(`${inspector} .package-info`);
    await details.locator('summary').click();
    respond();
    const newCard = p.locator(`[data-card="${newId}"]`);
    await newCard.waitFor();
    assert.equal(await p.locator('.pcard').count(), upstream.plugins.length + 1);
    assert.equal(await details.getAttribute('open'), '');
    assert.equal(await p.locator(`${inspector} h2`).innerText(), upgraded.i18n.en.name);
    assert.equal(await details.locator('a').first().getAttribute('href'), upgraded.download_url);
    assert.deepEqual(await details.locator('dd').allTextContents(), [upgraded.id, upgraded.sha256]);
    assert.match(await p.locator(`${inspector} .ins-meta`).innerText(), /contributors · ↓ 1\.4k · v0\.7\.4-rc\.1\+build\.2/);
    assert.equal(await p.locator('.pcard-meta').filter({ hasText: '↓' }).count(), 1);
    await widthOK(p, `remote upgrade ${width}`);

    if (mobile) await p.keyboard.press('Escape');
    await p.locator('[data-category="1"]').click();
    assert.equal(await p.locator('.pcard').count(), 2);
    await p.locator('[data-search]').fill(added.i18n['zh-CN'].name);
    assert.equal(await p.locator('.pcard').count(), 1);
    await newCard.locator('[data-pick]').click();
    assert.equal(await newCard.locator('img').count(), 0);
    assert.equal(await p.locator(`${inspector} h2`).innerText(), added.i18n.en.name);
    assert.equal(await newCard.locator('.pcard-desc').innerText(), 'For health records and data management.');
    assert.equal(await newCard.locator('.ptag').innerText(), 'Health & Data');
    await language(p, 'zh', mobile ? '[data-dialog=sheet]' : '.topbar');
    assert.equal(await p.locator(`${inspector} h2`).innerText(), added.i18n['zh-CN'].name);
    assert.equal(await newCard.locator('.pcard-desc').innerText(), '健康记录与数据管理。');
    assert.equal(await newCard.locator('.ptag').innerText(), '健康与数据');
    assert.match(await p.locator(`${inspector} .perm-list`).innerText(), /读取和保存插件自己的连接密钥/);
    await details.locator('summary').click();
    assert.deepEqual(await details.locator('dd').allTextContents(), [added.id, added.sha256]);
    await p.locator(`${inspector} .ins-cta`).click();
    await p.locator('[data-dialog=devices] [name=url]').fill('http://127.0.0.1:8000');
    await p.locator('[data-dialog=devices] [type=submit]').click();
    assert.equal(await details.getAttribute('open'), '');
    assert.equal(await p.locator(`${inspector} [data-import]`).getAttribute('href'),
      `http://127.0.0.1:8000/#plugins/import?source=official&id=${newId}`);
    await widthOK(p, `remote added plugin ${width}`);

    await p.evaluate(({ upstream, added, invalidIds }) => {
      const view = globalThis.CatalogView;
      const invalid = [
        ...invalidIds,
        { ...added, official: false }, { ...added, sha256: 'bad' },
        { ...added, download_url: `${added.download_url}?x` },
        { ...added, download_url: added.download_url.replace('raw.githubusercontent.com', 'evil.test') },
        { ...added, i18n: { ...added.i18n, en: null } },
        { ...added, i18n: { ...added.i18n, en: { ...added.i18n.en, permissions_summary: null } } },
        upstream.plugins[0],
      ];
      for (const entry of invalid) {
        if (view.reconcile({ ...upstream, plugins: [...upstream.plugins, entry] }, [])) throw Error('Invalid release accepted');
      }
      if (invalidIds.some(({ id }) => view.importUrl('https://example.org', id))) {
        throw Error('Invalid deep-link plugin ID accepted');
      }
    }, { upstream, added, invalidIds });
    console.log(`${width}px: upstream catalog, delayed upgrade + 48-character new ID, bilingual details, preserved package state, download spacing, strict archive and ID validation`);
    await ctx.close();
  }
  const smoke = await context(1024);
  await smoke.route(catalog, (route) => route.fulfill({
    contentType: 'application/json', body: 'malformed JSON',
  }));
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
  assert.equal(await local.locator('[data-panel="1"]').isVisible(), true);
  await local.locator('.hero-actions a').last().click();
  assert.equal(await local.locator('.pcard').count(), snapshot.plugins.length);
  assert.equal(await local.locator('html').getAttribute('lang'), 'zh-CN');
  await smoke.close();
  assert.deepEqual(errors, []);
  console.log(`PASS: ${checks} width checks, fetch failure + delayed upstream refresh, download-count rules, 0 console/page errors, 0 local resource errors.`);
} finally {
  await browser.close();
}
