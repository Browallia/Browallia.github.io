import '../js/icons.js';
import { COPY } from './copy.mjs';
import { pluginsCount, releaseLink, version } from './site-meta.mjs';

const SVG = globalThis.NekoIcons;
export const AGENT = 'https://github.com/Browallia/neko-agent';
export const OPS = `${AGENT}/blob/main/docs/deployment-and-ops.md`;
export const DOCS = { zh: `${AGENT}/blob/main/README.zh-CN.md`, en: `${AGENT}/blob/main/README.md` };
export const PLUGINS = 'https://github.com/Browallia/neko-plugins';
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

export function languageSwitch(lang) {
  return `<div class="lang-switch" role="group" aria-label="${lang === 'zh' ? '语言' : 'Language'}">
    <button type="button" lang="zh-CN" aria-label="中文" data-lang="zh" aria-pressed="${lang === 'zh'}">中</button><span class="sep" aria-hidden="true">/</span><button type="button" lang="en" aria-label="English" data-lang="en" aria-pressed="${lang === 'en'}">EN</button>
  </div>`;
}

export function header(lang, shop = false) {
  const { nav } = COPY[lang];
  const home = shop ? '../' : './';
  const bazaar = shop ? './' : 'plugins/';
  return `
  <header class="topbar">
    <div class="wrap topbar-inner">
      <div class="topbar-left">
        <a class="brand" href="${home}"><span class="brand-mark" aria-hidden="true">${SVG.nekoMark}</span><span>Neko</span></a>
        <nav class="nav" aria-label="${lang === 'zh' ? '主导航' : 'Main navigation'}">
          <a ${shop ? '' : 'class="active"'} href="${home}#features">${nav.features}</a>
          <a href="${home}#local">${nav.local}</a>
          <a href="${DOCS[lang]}">${nav.docs}</a>
          <a href="${AGENT}">${nav.github}</a>
        </nav>
      </div>
      <div class="nav-right">
        ${languageSwitch(lang)}
        <a class="ghost-pill ${shop ? 'active' : ''}" href="${bazaar}" ${shop ? 'aria-current="page"' : ''}>${SVG.bazaarGrid}<span>${nav.shop}</span><span class="count-chip">${pluginsCount}</span></a>
        <a class="btn btn-primary btn-sm topbar-cta" href="${home}#quick-start">${nav.cta}</a>
        ${shop ? `<a class="btn btn-primary btn-sm mobile-shop-link" href="${bazaar}" aria-current="page">${nav.shop}</a>` : ''}
      </div>
    </div>
  </header>`;
}

export function footer(lang, shop = false) {
  const c = COPY[lang];
  const links = [OPS, `${AGENT}/blob/main/docs/plugin-sdk.md`, shop ? './' : 'plugins/', `${AGENT}/releases`, AGENT];
  return `<footer class="footer"><div class="wrap footer-inner">
    <div class="footer-brand"><span class="brand-mark brand-mark-sm" aria-hidden="true">${SVG.nekoMarkSm}</span><span>${c.footer.left}</span><a ${releaseLink}>${version}</a></div>
    <div class="footer-links">${c.footer.links.map((label, i) => `<a href="${links[i]}">${label}</a>`).join('')}</div>
  </div></footer>`;
}
