import '../js/meta-values.js';
import { readFileSync } from 'node:fs';

export const META = JSON.parse(readFileSync(new URL('../data/site-meta.json', import.meta.url)));
export const version = `<strong class="mono" data-neko-version>${META.version}</strong>`;
export const pluginsCount = `<span class="mono" data-neko-plugins-count>${META.pluginsCount}</span>`;
export const releaseLink = `href="${META.releaseUrl}" data-neko-release-url`;
export function releaseDate(lang) {
  const text = NekoMetaValues.dateText(META.releaseDate, lang);
  return `<time data-neko-release-date datetime="${META.releaseDate}">${text}</time>`;
}
