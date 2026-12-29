import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import '../js/meta-values.js';
import '../js/catalog-view.js';

const values = NekoMetaValues;
const metadataPath = new URL('../data/site-meta.json', import.meta.url);
const baseline = JSON.parse(readFileSync(metadataPath, 'utf8'));
const snapshot = JSON.parse(readFileSync(new URL('../data/catalog-snapshot.json', import.meta.url), 'utf8'));
const plugins = CatalogView.readCatalog(snapshot);
assert.ok(plugins, 'Expected a verified plugin snapshot from scripts/sync-catalog.mjs');

async function load(url) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(10_000), redirect: 'error' });
  assert.ok(response.ok, `GitHub returned HTTP ${response.status} for ${url}`);
  return response.json();
}

const [releaseBody, repository] = await Promise.all([
  load(`${values.api}/releases/latest`), load(values.api),
]);
const release = values.fromRelease(releaseBody, baseline.version);
const stars = values.stars(repository.stargazers_count);
assert.ok(release, 'GitHub must return a valid stable release at or above the current version');
assert.notEqual(stars, null, 'GitHub must return a valid star count');
const output = JSON.stringify({ ...release, stars, pluginsCount: plugins.size }, null, 2) + '\n';
if (readFileSync(metadataPath, 'utf8') !== output) writeFileSync(metadataPath, output);
console.log(`${release.version}, ${stars} stars, ${plugins.size} verified add-ons.`);
