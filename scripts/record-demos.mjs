import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { DEMOS, demoAssets } from '../src/demos.mjs';
import { demoFixture } from './demo-fixtures.mjs';

import { chromium, loadScene, width, height } from './capture-neko.mjs';

const mediaRoot = fileURLToPath(new URL('../', import.meta.url));
const fps = 30, seconds = 10;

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
      await loc('#turn2 .subtask-bar').first().waitFor();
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
    await at(1900); await page.keyboard.press('Escape');
    await at(2350); await click(row(12).locator('.subtask-bar'));
    const drawer = loc('dialog.execution[open]');
    await drawer.waitFor();
    await at(3500); await click(drawer.locator('.exec-step-row').filter({ hasText: t.build }));
    const input = drawer.locator('.exec-input-row textarea');
    const send = drawer.locator('.exec-send-btn');
    const messages = drawer.locator('.exec-msg-bubble.user');
    await at(3950); await input.focus();
    await input.pressSequentially(t.queuedFollow, { delay: 12 });
    await at(4600); await click(send);
    await messages.getByText(t.queuedFollow, { exact: true }).waitFor();
    await at(5350); await click(drawer.locator('.exec-mode-pill.steer'));
    await input.pressSequentially(t.follow, { delay: 12 });
    await at(6200); await click(send);
    await messages.getByText(t.follow, { exact: true }).waitFor();
    assert.deepEqual(requests, [{ mode: 'queue', content: t.queuedFollow }, { mode: 'steer', content: t.follow }]);
  };
}

function encode(directory, scene, lang) {
  const ffmpeg = process.env.FFMPEG || 'ffmpeg';
  const input = join(directory, '%03d.png');
  const opening = join(directory, 'opening.png');
  const transition = '[0:v]format=yuv420p[main];[1:v]format=yuva420p,fade=t=in:st=9.4:d=0.55:alpha=1[reset];[main][reset]overlay';
  const graph = scene === 'wiki-graph';
  for (const { src } of demoAssets(scene, lang).sources) {
    const codec = src.endsWith('.webm')
      ? ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', graph ? '29' : '24', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4']
      : ['-c:v', 'libx264', '-preset', 'medium', '-crf', graph ? '22' : '19', '-movflags', '+faststart'];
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
    const elapsed = Date.now() - start;
    assert.ok(elapsed < 9400, `Scene actions took ${elapsed} ms and missed the loop transition`);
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
      if (process.env.DEMO_ONLY && !`${scene}-${lang}`.includes(process.env.DEMO_ONLY)) continue;
      const directory = join(scratch, `${scene}-${lang}`);
      await mkdir(directory);
      const fixture = demoFixture(lang, scene);
      const { page, errors } = await loadScene(browser, lang, scene, fixture, { pointer: true });
      try {
        const action = await setupScene(page, scene, fixture, { pointer: true });
        if (process.env.DEMO_DEBUG) await action(async () => {});
        else await record(page, action, directory);
        assert.deepEqual(errors, []);
      } catch (error) {
        await page.screenshot({ path: join(mediaRoot, 'test-results/neko-demo-record-error.png') });
        throw error;
      } finally {
        await page.close();
      }
      if (!process.env.DEMO_DEBUG) encode(directory, scene, lang);
      console.log(`${scene}-${lang}`);
    }
  }
} finally {
  await browser.close();
  await rm(scratch, { recursive: true, force: true });
}
