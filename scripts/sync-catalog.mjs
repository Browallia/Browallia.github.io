import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import '../js/catalog-view.js';

const root = resolve(process.argv[2] || '../neko-plugins');
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const copy = JSON.parse(readFileSync(new URL('../data/catalog-copy.json', import.meta.url), 'utf8'));
const catalog = read('catalog.json');
assert.ok(globalThis.CatalogView.readCatalog(catalog), 'Invalid upstream catalog');
const registry = read('registry.json');
const dirs = readdirSync(resolve(root, 'plugins'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory()).map(({ name }) => name).sort();
assert.deepEqual(catalog.plugins.map(({ id }) => id).sort(), dirs, 'Catalog and plugin folders must match');
assert.deepEqual(registry.plugins.map(({ id }) => id).sort(), dirs, 'Registry and plugin folders must match');

const presentation = {};
for (const plugin of catalog.plugins) {
  const { id, version, min_pa_version, sha256 } = plugin;
  const manifest = read(`plugins/${id}/plugin.json`);
  const entry = registry.plugins.find((p) => p.id === id);
  assert.equal(id, manifest.id);
  assert.equal(version, manifest.version);
  assert.equal(version, entry.latest_version);
  assert.equal(min_pa_version, manifest.min_pa_version);
  assert.equal(min_pa_version, entry.min_pa_version);
  assert.equal(manifest.runtime.type, entry.runtime_type);
  assert.equal(plugin.author, entry.author);
  assert.equal(manifest.license, entry.license);
  const archive = `dist/${id}-${version}.tar.gz`;
  assert.equal(archive, entry.download_url);
  assert.equal(sha256, entry.sha256);
  assert.equal(createHash('sha256').update(readFileSync(resolve(root, archive))).digest('hex'), sha256,
    `Archive hash mismatch for ${id}`);
  const packed = JSON.parse(execFileSync('tar', ['-xOzf', resolve(root, archive), `${id}/plugin.json`], { encoding: 'utf8' }));
  assert.deepEqual(packed, manifest, `Archive manifest mismatch for ${id}`);
  for (const locale of ['zh-CN', 'en']) {
    assert.deepEqual(plugin.i18n[locale].permissions_summary.map((summary) => summary.split(' — ')[0]),
      manifest.permissions, `Catalog permissions mismatch for ${id}/${locale}`);
  }
  presentation[id] = { ...copy[id], runtime_type: manifest.runtime.type, license: manifest.license };
}

// Keep the site's card order. New plugins without presentation hints follow the existing cards.
const byId = new Map(catalog.plugins.map((plugin) => [plugin.id, plugin]));
const plugins = [...new Set([...Object.keys(copy).filter((id) => byId.has(id)), ...byId.keys()])]
  .map((id) => byId.get(id));
writeFileSync(new URL('../data/catalog-snapshot.json', import.meta.url),
  JSON.stringify({ ...catalog, plugins, presentation }, null, 2) + '\n');
console.log(`Verified ${plugins.length} archives against registry SHA-256 and packaged manifests.`);
