import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMOS, demoAssets } from '../src/demos.mjs';
import { COPY } from '../src/copy.mjs';
import { escapeHtml } from '../src/layout.mjs';
import { chromium, loadScene } from './capture-neko.mjs';
import { demoFixture } from './demo-fixtures.mjs';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const ffmpeg = process.env.FFMPEG || 'ffmpeg';
const imgData = async (file, type) => `data:image/${type};base64,${(await readFile(file)).toString('base64')}`;
const browser = await chromium.launch();
const scratch = await mkdtemp(join(tmpdir(), 'neko-shots-'));

async function screenshot(lang, scene, mobile = false) {
  const fixture = demoFixture(lang, scene, { poster: true, decisionCard: mobile });
  const { page, errors } = await loadScene(browser, lang, scene, fixture, { mobile });
  try {
    if (scene === 'pipeline-board') {
      await page.locator('.active-tasks-pill').click();
      await page.locator('.subtask-board-drawer .board-track').waitFor();
    } else if (scene === 'wiki-graph') {
      await page.waitForFunction(() => window.demoNodes?.length >= 16);
      await page.waitForTimeout(850);
    } else {
      await page.locator('#turn1 .subtask-bar').first().waitFor();
    }
    await page.mouse.move(1, 1);
    const output = mobile ? `shot-mobile-${lang}.webp` : demoAssets(scene, lang).poster.split('/').pop();
    const png = join(scratch, 'capture.png');
    await page.screenshot({ path: png, animations: 'disabled' });
    execFileSync(ffmpeg, ['-loglevel', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', '88', join(assets, output)]);
    assert.deepEqual(errors, []);
    console.log(output);
  } finally {
    await page.close();
  }
}

async function shareCard(lang, shop) {
  const c = COPY[lang];
  const zh = lang === 'zh';
  const title = shop
    ? (zh ? '官方插件与主题' : 'Official add-ons and themes')
    : (zh ? '跑在自己电脑上的<br>多模型 AI 工作台' : 'Your AI workspace.<br>On your computer.');
  const lead = shop
    ? (zh ? '选你需要的扩展，在自己的 Neko 里确认安装。' : 'Pick what you need and install it in your own Neko.')
    : (zh ? '边聊天边处理后台任务，习惯与笔记留在本机。' : 'Keep chatting while tasks run. Your notes and preferences stay on your computer.');
  const tags = shop
    ? (zh ? ['官方目录', '安装前查看权限'] : ['Official directory', 'Permissions upfront'])
    : [c.hero.badgeOpen, c.hero.badgeLocal];
  const avatar = await imgData(join(assets, 'avatar-64.png'), 'png');
  const media = shop
    ? `<div class="tiles">${c.bazaar.tiles.map(tile => `<div class="tile"><strong>${escapeHtml(tile.title)}</strong><p>${escapeHtml(tile.desc)}</p></div>`).join('')}</div>`
    : `<img class="desktop" src="${await imgData(join(assets, `shot-main-chat-${lang}.webp`), 'webp')}"><img class="phone" src="${await imgData(join(assets, `shot-mobile-${lang}.webp`), 'webp')}">`;
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, locale: c.langAttr, serviceWorkers: 'block' });
  try {
    await page.route('**/*', route => route.abort());
    await page.setContent(`<!doctype html><html lang="${c.langAttr}"><meta charset="utf-8"><style>
      * { box-sizing: border-box; }
      body { margin: 0; background: linear-gradient(135deg,#fff,#eef2f9); color: #0d1117;
        font: 24px/1.45 Inter, system-ui, "Noto Sans CJK SC", sans-serif; }
      main { width: 1200px; height: 630px; overflow: hidden; position: relative; display: grid;
        grid-template-columns: 46% 54%; }
      .copy { padding: 56px 24px 50px 52px; display: flex; flex-direction: column; align-items: start; }
      .brand { display: flex; align-items: center; gap: 12px; font-weight: 650; }
      .brand img { width: 43px; height: 43px; border-radius: 12px; }
      h1 { font-size: 50px; letter-spacing: -.035em; line-height: 1.16; margin: 44px 0 20px; }
      p { color: #445167; margin: 0; }
      .tags { display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto; }
      .tags span { background: white; border: 1px solid #dce2eb; border-radius: 20px; font-size: 16px; padding: 5px 12px; }
      .media { position: relative; align-content: center; }
      .desktop { width: 620px; position: absolute; top: 134px; left: 1px; border-radius: 13px;
        border: 1px solid #c8d1de; box-shadow: 0 20px 40px #0d11171c; }
      .phone { position: absolute; width: 172px; right: 44px; bottom: -18px;
        border-radius: 22px 22px 0 0; border: 5px solid #161b22; box-shadow: 0 15px 28px #0d11173c; }
      .tiles { padding: 0 44px 0 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
      .tile { background: white; border: 1px solid #dce2eb; border-radius: 12px; padding: 16px; font-size: 19px; }
      .tile p { font-size: 17px; margin-top: 5px; }
      </style><main><div class="copy"><div class="brand"><img src="${avatar}" alt="">${shop ? c.shop.title : 'Neko'}</div>
      <h1>${title}</h1><p>${lead}</p><div class="tags">${tags.map(tag => `<span>${tag}</span>`).join('')}</div>
      </div><div class="media">${media}</div></main>`);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(img => img.decode())); });
    const output = `og-${shop ? 'plugins' : 'home'}-${lang}.jpg`;
    const jpeg = await page.screenshot({ path: join(assets, output), type: 'jpeg', quality: 85 });
    assert.ok(jpeg.length <= 110_000, `${output} exceeds 110 KB`);
    console.log(output);
  } finally {
    await page.close();
  }
}

try {
  for (const lang of ['en', 'zh']) {
    for (const scene of DEMOS) await screenshot(lang, scene);
    await screenshot(lang, 'main-chat', true);
    await shareCard(lang, false);
    await shareCard(lang, true);
  }
} finally {
  await browser.close();
  await rm(scratch, { recursive: true, force: true });
}
