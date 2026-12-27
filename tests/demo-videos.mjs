import assert from 'node:assert/strict';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMOS, demoAssets } from '../src/demos.mjs';

const require = createRequire(import.meta.url);
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const origin = process.env.SITE_URL || 'http://127.0.0.1:8703';
const shots = process.env.DEMO_SCREENSHOTS;
if (shots) await mkdir(shots, { recursive: true });

for (const lang of ['en', 'zh']) {
  for (const demo of DEMOS) {
    for (const { src } of demoAssets(demo, lang).sources) {
      const file = fileURLToPath(new URL('../' + src, import.meta.url));
      const { size } = await stat(file);
      assert.ok(size >= 500_000 && size <= 1_800_000, `${src}: ${size} bytes`);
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

async function videoFrame(video) {
  const { width, height, frameWidth, frameHeight, fit } = await video.evaluate(el => {
    const video = el.getBoundingClientRect();
    const frame = el.parentElement.getBoundingClientRect();
    return { width: video.width, height: video.height, frameWidth: frame.width,
      frameHeight: frame.height, fit: getComputedStyle(el).objectFit };
  });
  assert.ok(width > 0 && height > 0);
  assert.ok(Math.abs(width - height * 16 / 9) < 1, `Expected a 16:9 video, got ${width}×${height}`);
  assert.deepEqual([width, height, fit], [frameWidth, frameHeight, 'contain']);
  return { width, height };
}

async function paused(page, video) {
  const el = await video.elementHandle();
  await page.waitForFunction(video => video.paused, el);
  const time = await video.evaluate(el => el.currentTime);
  await page.waitForTimeout(200);
  assert.equal(await video.evaluate(el => el.currentTime), time);
}

async function frame(page, video, time, name) {
  if (!shots) return;
  const el = await video.elementHandle();
  await page.waitForFunction(({ el, time }) => el.currentTime >= time, { el, time });
  await video.screenshot({ path: join(shots, name + '.png') });
}

const viewports = [[chromium, 1440, false], [chromium, 390, true]];
if (process.env.TEST_WEBKIT) viewports.push([webkit, 390, true]);

for (const [engine, width, mobile] of viewports) {
  const browser = await engine.launch();
  const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  const stage = page.locator('[data-stage-video]');
  const stageControl = page.locator('.stage-ctrl');
  const tab = index => page.locator(`[data-view="${index}"]`);
  const language = lang => page.locator(`.topbar [data-lang="${lang}"]`);
  const wiki = page.locator('.mini-win video');
  const board = page.locator('.bento-media video');

  try {
    if (engine === chromium) {
      // Load each alternate encoding in the browser as well as the homepage's preferred source.
      await page.goto(origin + '/?lang=en');
      for (const lang of ['en', 'zh']) {
        for (const demo of DEMOS) {
          const { src } = demoAssets(demo, lang).sources.find(source => source.type === 'video/mp4');
          const alternate = await page.evaluate(async url => {
            const video = document.createElement('video');
            video.muted = true;
            video.playsInline = true;
            video.src = url;
            await video.play();
            await new Promise(resolve => video.addEventListener('timeupdate', resolve, { once: true }));
            video.pause();
            return [video.readyState, video.currentTime];
          }, src);
          assert.ok(alternate[0] >= 2 && alternate[1] > 0, src);
        }
      }
    }
    await page.goto(origin + '/?lang=en');
    await advancing(page, stage);
    assert.ok((await videoFrame(stage)).height <= 520);
    for (const lang of ['en', 'zh']) {
      await language(lang).click();
      if (lang === 'zh') assert.equal(await tab(2).getAttribute('aria-pressed'), 'true');
      for (const [index, demo] of DEMOS.entries()) {
        await tab(index).click();
        const assets = demoAssets(demo, lang);
        assert.equal(await stage.getAttribute('poster'), assets.poster);
        await advancing(page, stage);
        const current = await stage.evaluate(el => el.currentSrc);
        assert.ok(assets.sources.some(({ src }) => new URL(src, origin).href === current));
        if (engine === chromium) assert.ok(current.endsWith('.webm'));
        if (width === 1440 && lang === 'zh' && index === 0) await frame(page, stage, 4.25, 'desktop-chat-zh');
        if (width === 1440 && lang === 'en' && index === 1) await frame(page, stage, 2.35, 'desktop-wiki-en');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
      }
    }

    for (const [video, index] of [[wiki, 1], [board, 2]]) {
      await video.evaluate(el => el.scrollIntoView({ block: 'center' }));
      await advancing(page, video);
      assert.equal(await video.getAttribute('poster'), demoAssets(DEMOS[index], 'zh').poster);
      assert.match(await video.evaluate(el => el.currentSrc), /-zh\.(webm|mp4)$/);
    }
    await stage.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await advancing(page, stage);
    await stageControl.click();
    await paused(page, stage);
    await language('en').click();
    assert.equal(await tab(2).getAttribute('aria-pressed'), 'true');
    await paused(page, stage);
    await stageControl.click();
    await advancing(page, stage);
    await stage.evaluate(el => { el.currentTime = 9.8; });
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-stage-video]');
      return el.currentTime < 0.55 && !el.paused;
    });
    await wiki.scrollIntoViewIfNeeded();
    await advancing(page, wiki);
    await board.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await advancing(page, board);
    if (engine === chromium && mobile) await frame(page, board, 8.85, 'mobile-board-en');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await paused(page, wiki);
    await paused(page, board);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    for (const [video, control] of [[stage, stageControl], [wiki, page.locator('.mini-win [data-demo-toggle]')], [board, page.locator('.bento-media [data-demo-toggle]')]]) {
      await video.evaluate(el => el.scrollIntoView({ block: 'center' }));
      await paused(page, video);
      assert.equal(await video.locator('source').count(), 0);
      assert.notEqual(await video.getAttribute('poster'), null);
      assert.equal(await video.getAttribute('webkit-playsinline'), '');
      const posterFrame = await videoFrame(video);
      await control.click();
      await advancing(page, video);
      assert.deepEqual(await videoFrame(video), posterFrame);
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()} ${width}px: all demos, controls, locales, reduced motion and viewport playback passed`);
  } finally {
    await browser.close();
  }
}

const fallbackBrowser = await chromium.launch();
try {
  const page = await fallbackBrowser.newPage();
  await page.route('**/assets/demo-*.webm', route => route.fulfill({ contentType: 'video/webm', body: 'Invalid WebM' }));
  await page.goto(origin + '/?lang=en');
  const stage = page.locator('[data-stage-video]');
  await advancing(page, stage);
  assert.match(await stage.evaluate(el => el.currentSrc), /demo-main-chat-en\.mp4$/);
  console.log('Chromium: MP4 fallback advances when WebM cannot be decoded');

  const blocked = await fallbackBrowser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await blocked.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    let refuseAutoplay = true;
    HTMLMediaElement.prototype.play = function () {
      if (refuseAutoplay) {
        refuseAutoplay = false;
        document.documentElement.dataset.autoplayBlocked = 'true';
        return Promise.reject(new DOMException('Autoplay blocked for test', 'NotAllowedError'));
      }
      return play.call(this);
    };
  });
  await blocked.goto(origin + '/?lang=en');
  const blockedStage = blocked.locator('[data-stage-video]');
  await blocked.locator('html[data-autoplay-blocked]').waitFor();
  await blocked.waitForFunction(() => !document.querySelector('[data-stage-video] source'));
  await paused(blocked, blockedStage);
  const posterFrame = await videoFrame(blockedStage);
  await blocked.locator('.stage-ctrl').click();
  await advancing(blocked, blockedStage);
  assert.deepEqual(await videoFrame(blockedStage), posterFrame);
  console.log('Chromium 390px: blocked autoplay preserves the poster and a tap starts playback');
} finally {
  await fallbackBrowser.close();
}
