import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(process.argv[2] || '../neko-plugins');
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const copy = JSON.parse(readFileSync(new URL('../data/catalog-copy.json', import.meta.url), 'utf8'));
const registry = read('registry.json');
const dirs = readdirSync(resolve(root, 'plugins'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
assert.deepEqual(dirs.sort(), Object.keys(copy).sort(), 'Update bilingual copy for every official plugin');
assert.deepEqual(registry.plugins.map(({ id }) => id).sort(), dirs, 'Registry and plugin folders must match');
const plugins = Object.entries(copy).map(([id, translated]) => {
  assert.match(id, /^neko-plugin-[a-z0-9-]+$/);
  const manifest = read(`plugins/${id}/plugin.json`);
  const entry = registry.plugins.find((p) => p.id === id);
  assert.equal(id, manifest.id);
  assert.equal(manifest.version, entry.latest_version);
  assert.match(manifest.version, /^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/);
  assert.equal(manifest.min_pa_version, entry.min_pa_version);
  assert.equal(manifest.runtime.type, entry.runtime_type);
  assert.equal(manifest.author.name, entry.author);
  assert.equal(manifest.license, entry.license);
  const archive = `dist/${id}-${manifest.version}.tar.gz`;
  assert.equal(archive, entry.download_url);
  const sha256 = createHash('sha256').update(readFileSync(resolve(root, archive))).digest('hex');
  assert.equal(sha256, entry.sha256, `Archive hash mismatch for ${id}`);
  const packed = JSON.parse(execFileSync('tar', ['-xOzf', resolve(root, archive), `${id}/plugin.json`], { encoding: 'utf8' }));
  assert.deepEqual(packed, manifest, `Archive manifest mismatch for ${id}`);
  return { id, ...translated, version: manifest.version, min_pa_version: manifest.min_pa_version,
    author: entry.author, license: manifest.license, runtime_type: manifest.runtime.type,
    permissions: manifest.permissions, download_url: archive, sha256, downloads: null };
});
writeFileSync(new URL('../data/catalog-snapshot.json', import.meta.url), JSON.stringify({ catalog_version: '1.0', plugins }, null, 2) + '\n');
console.log(`Verified ${plugins.length} archives against registry SHA-256 and packaged manifests.`);
