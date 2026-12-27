import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import '../js/icons.js';
import '../js/catalog-view.js';
import { SHOP_UI } from '../src/shop-ui.mjs';

const view = globalThis.CatalogView;
const snapshot = JSON.parse(readFileSync(new URL('../data/catalog-snapshot.json', import.meta.url)));
const bundled = view.bundledPlugins(snapshot);

test('import links preserve the Neko address and carry exactly two fragment parameters', () => {
  for (const [base, pathname] of [
    ['http://127.0.0.1:8000', '/'],
    ['http://[::1]:8000/', '/'],
    [' https://neko.example/我的%20Neko/ ', '/%E6%88%91%E7%9A%84%20Neko/'],
    ['https://neko.example/prefix///', '/prefix/'],
  ]) {
    for (const id of ['abc', 'a'.repeat(48), ...bundled.map((plugin) => plugin.id)]) {
      const url = new URL(view.importUrl(base, id));
      assert.equal(url.pathname, pathname);
      assert.equal(url.search, '');
      const prefix = '#plugins/import?';
      assert.ok(url.hash.startsWith(prefix));
      assert.deepEqual([...new URLSearchParams(url.hash.slice(prefix.length))], [
        ['source', 'official'], ['id', id],
      ]);
    }
  }
  for (const base of ['javascript:alert(1)', 'https://a:b@neko.example', 'https://neko.example/?', 'https://neko.example/#']) {
    assert.equal(view.importUrl(base, 'abc'), null);
  }
  for (const id of ['ab', 'a'.repeat(49), 'abc\n', 'abc%0A', 'abc&id=def', 'abc/def', 'ABC']) {
    assert.equal(view.importUrl('https://neko.example', id), null);
  }
});

test('catalog refresh keeps plain-language copy and shows unknown details in a closed panel', () => {
  const source = snapshot.plugins[0];
  const id = 'new-health-plugin';
  const zh = { ...source.i18n['zh-CN'], permissions_summary: ['future:permission — 原始权限'] };
  const en = { ...source.i18n.en, permissions_summary: ['future:permission — Original permission'] };
  const updated = { ...source, version: '9.0.0', sha256: 'a'.repeat(64),
    download_url: source.download_url.replace(source.version, '9.0.0') };
  const added = { ...source, id, download_url: source.download_url.replace(source.id, id), i18n: { 'zh-CN': zh, en } };
  const refreshed = view.reconcile({ ...snapshot, plugins: [updated, added] }, bundled);
  const known = refreshed.find((plugin) => plugin.id === source.id);
  const unknown = refreshed.find((plugin) => plugin.id === id);
  for (const [lang, ui] of Object.entries(SHOP_UI)) {
    const cards = view.cards([known, unknown], known.id, lang, ui);
    assert.ok(cards.includes(known.description[lang]));
    assert.ok(cards.includes(view.esc(ui.catalogCategories[0])));
    assert.ok(cards.includes(ui.catalogFallback[0]));
    assert.doesNotMatch(cards, /WebDAV|Webhook|future:permission/i);
    const detail = view.inspector(unknown, lang, ui, 'https://neko.example');
    const [primary, extra] = detail.split('<details class="package-info"');
    assert.ok(primary.includes(ui.unknownPermission));
    assert.doesNotMatch(primary, /future:permission|raw\.githubusercontent\.com|tree\/main\/plugins/);
    assert.ok(extra.startsWith(` data-id="${id}"><summary>${ui.metadata}</summary>`));
    assert.ok(extra.includes('future:permission'));
    assert.ok(extra.includes(unknown.sha256));
    assert.ok(extra.includes(unknown.download_url));
    assert.ok(extra.includes(`/tree/main/plugins/${id}`));
    assert.ok(view.inspector(known, lang, ui).includes(ui.remotePackage));
  }
});
