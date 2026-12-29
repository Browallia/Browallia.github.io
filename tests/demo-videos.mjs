import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { DEMOS, demoAssets } from '../src/demos.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const origin = process.env.SITE_URL || 'http://127.0.0.1:8703';

let mediaBytes = 0;
for (const lang of ['en', 'zh']) {
  for (const demo of DEMOS) {
    for (const { src } of demoAssets(demo, lang).sources) {
      const file = fileURLToPath(new URL('../' + src, import.meta.url));
      const { size } = await stat(file);
      mediaBytes += size;
      assert.ok(size > 0 && size <= 950_000, `${src}: ${size} bytes`);
      const probe = spawnSync(process.env.FFMPEG || 'ffmpeg',
        ['-hide_banner', '-i', file, '-t', '0', '-f', 'null', '-'], { encoding: 'utf8' });
      assert.equal(probe.status, 0, probe.error?.message ?? probe.stderr);
      const input = probe.stderr.split('Stream mapping:')[0];
      assert.doesNotMatch(input, /Audio:/);
      const codec = src.endsWith('.webm') ? 'vp9' : 'h264';
      assert.match(input, new RegExp(`Video: ${codec}.*1280x720.*30 fps`));
      if (codec === 'h264') {
        const bytes = await readFile(file);
        const atoms = [];
        for (let offset = 0; offset + 8 <= bytes.length;) {
          atoms.push(bytes.toString('ascii', offset + 4, offset + 8));
          const length = bytes.readUInt32BE(offset);
          assert.ok(length >= 8, src);
          offset += length;
        }
        assert.ok(atoms.includes('moov') && atoms.indexOf('moov') < atoms.indexOf('mdat'), src);
      }
      const time = Number(input.match(/Duration: 00:00:(\d+\.\d+)/)?.[1]);
      assert.ok(time >= 9.5 && time <= 10.5, src);
      console.log(`${src} ${time.toFixed(2)}s 1280×720 ${size} bytes`);
    }
  }
}

for (const lang of ['en', 'zh']) {
  for (const name of [
    ...DEMOS.map(scene => `shot-${scene}-${lang}.webp`), `shot-mobile-${lang}.webp`,
    `og-home-${lang}.jpg`, `og-plugins-${lang}.jpg`,
  ]) mediaBytes += (await stat(new URL(`../assets/${name}`, import.meta.url))).size;
}
assert.ok(mediaBytes <= 6_500_000, `Media budget exceeded: ${mediaBytes} bytes`);

async function advancing(page, video) {
  const videoElement = await video.elementHandle();
  await page.waitForFunction(el => el.readyState >= 2 && !el.paused && el.currentTime > 0.17, videoElement);
  const { duration, width, height, muted, defaultMuted, loop, playsInline } = await video.evaluate(el => ({
    duration: el.duration, width: el.videoWidth, height: el.videoHeight,
    muted: el.muted, defaultMuted: el.defaultMuted, loop: el.loop, playsInline: el.playsInline,
  }));
  assert.ok(duration >= 9.5 && duration <= 10.5);
  assert.deepEqual([width, height, muted, defaultMuted, loop, playsInline], [1280, 720, true, true, true, true]);
}

const widths = [1440, 390];
const errors = [];
const expectedMedia = /\/assets\/demo-.*\.(?:mp4|webm)$/;
const browser = await chromium.launch();

try {
  for (const width of widths) {
    const mobile = width === 390;
    const context = await browser.newContext({
      viewport: { width, height: 844 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
    });
    await context.route('https://api.github.com/**', route => route.fulfill({ json: {} }));
    await context.route('https://raw.githubusercontent.com/**', route => route.fulfill({ json: {} }));
    const page = await context.newPage();
    const requests = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    page.on('request', request => { if (expectedMedia.test(request.url())) requests.push(request.url()); });

    await page.goto(origin + '/?lang=en');
    for (const lang of ['en', 'zh']) {
      await page.locator(`.topbar [data-lang="${lang}"]`).click();
      assert.equal(await page.locator('video').count(), 0);
      const phone = page.locator('.mobile-product img');
      assert.equal(await phone.isVisible(), mobile);
      if (mobile) {
        await phone.scrollIntoViewIfNeeded();
        assert.equal(await phone.getAttribute('src'), `assets/shot-mobile-${lang}.webp`);
        assert.ok((await phone.evaluate(img => img.decode().then(() => img.naturalWidth))) === 780);
      }
      for (const [index, scene] of DEMOS.entries()) {
        const assets = demoAssets(scene, lang);
        await page.locator(`[data-view="${index}"]`).click();
        const panel = page.locator('[data-panel]:visible');
        const poster = panel.locator('img');
        const video = panel.locator('video');
        const play = panel.locator('.demo-play');
        const before = requests.length;
        assert.equal(await poster.getAttribute('src'), assets.poster);
        assert.deepEqual(await poster.evaluate(img => img.decode().then(() => [img.naturalWidth, img.naturalHeight])), [1280, 720]);
        assert.equal(await page.locator('video').count(), 0);
        assert.equal(requests.length, before);
        await play.click();
        await advancing(page, video);
        assert.ok(assets.sources.some(({ src }) => new URL(src, origin).href === requests.at(-1)));
        assert.ok((await video.evaluate(el => el.currentSrc)).endsWith(assets.sources[0].src));
        await play.click();
        const element = await video.elementHandle();
        await page.waitForFunction(el => el.paused, element);
        await panel.locator('[data-demo-still]').click();
        assert.equal(await page.locator('video').count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      }
      await page.locator('[data-view="3"]').click();
      assert.equal(await page.locator('.mobile-product').isVisible(), false);
      const pictured = page.locator('[data-panel="3"] img');
      assert.equal(await pictured.getAttribute('src'), `assets/shot-mobile-${lang}.webp`);
      await pictured.evaluate(img => img.decode());
      await page.locator('[data-view="0"]').click();
    }

    const panel = page.locator('[data-panel]:visible');
    const video = panel.locator('video');
    await panel.locator('.demo-play').click();
    await advancing(page, video);
    const element = await video.elementHandle();
    await page.locator('.footer').scrollIntoViewIfNeeded();
    await page.waitForFunction(el => el.paused, element);
    await page.locator(`.topbar [data-lang="en"]`).click();
    assert.equal(await page.locator('video').count(), 0);
    await panel.locator('.demo-play').click();
    await advancing(page, video);
    await page.locator('[data-view="1"]').click();
    assert.equal(await page.locator('video').count(), 0);
    await context.close();
    console.log(`PASS ${width}px: bilingual images and videos, lazy loading, tabs, viewport pause, reduced-motion preference`);
  }

  const page = await browser.newPage();
  await page.route('https://api.github.com/**', route => route.fulfill({ json: {} }));
  await page.route('https://raw.githubusercontent.com/**', route => route.fulfill({ json: {} }));
  await page.route('**/demo-main-chat-en.webm', route => route.fulfill({
    contentType: 'video/webm', body: 'unavailable encoding',
  }));
  await page.goto(origin + '/?lang=en');
  await page.locator('[data-panel="0"] .demo-play').click();
  await advancing(page, page.locator('video'));
  assert.match(await page.locator('video').evaluate(el => el.currentSrc), /demo-main-chat-en\.mp4$/);

  const blocked = await browser.newPage();
  await blocked.route('https://api.github.com/**', route => route.fulfill({ json: {} }));
  await blocked.route('https://raw.githubusercontent.com/**', route => route.fulfill({ json: {} }));
  await blocked.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
  });
  await blocked.goto(origin + '/?lang=zh');
  await blocked.locator('[data-panel="0"] .demo-play').click();
  await blocked.locator('[data-panel="0"] [data-demo-message]').filter({ hasText: '请重试播放演示。' }).waitFor();
  assert.equal(await blocked.locator('video').count(), 0);
  assert.equal(await blocked.locator('[data-panel="0"] img').isVisible(), true);
  assert.deepEqual(errors, []);
  console.log('PASS: MP4 fallback, rejected playback, and zero console, page or local resource errors');
} finally {
  await browser.close();
}
