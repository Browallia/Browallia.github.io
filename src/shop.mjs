import '../js/icons.js';
import '../js/catalog-view.js';
import { COPY } from './copy.mjs';
import { header, footer, languageSwitch, PLUGINS } from './layout.mjs';
import { pluginsCount } from './site-meta.mjs';
import { SHOP_UI } from './shop-ui.mjs';

const icon = globalThis.NekoIcons;
const view = globalThis.CatalogView;
const close = (ui) => `<button type="button" data-close class="close-btn" aria-label="${ui.close}" autofocus>${icon.close}</button>`;

export function shop(lang, plugins) {
  const { shop: s } = COPY[lang];
  const ui = SHOP_UI[lang];
  return `
  ${header(lang, true)}
  <main>
    <section class="shop-header">
      <div class="wrap">
        <div class="shop-header-top">
          <div><h1>${s.title}</h1><p>${s.sub}</p></div>
          <div class="shop-tools">
            <label class="search-box">${icon.search}<input type="search" data-search aria-label="${s.searchPlaceholder}" placeholder="${s.searchPlaceholder}"></label>
            <a class="submit-link" href="${PLUGINS}/blob/main/docs/DEVELOPMENT.md">${s.submitLink}</a>
          </div>
        </div>
        <p class="catalog-total">${lang === 'zh' ? `${pluginsCount} 款官方扩展` : `${pluginsCount} official add-ons`}</p>
        <div class="catalog-controls">
          <div class="filter-row" role="group" aria-label="${ui.filterLabel}">
            ${s.filters.map((f, i) => `<button type="button" data-category="${i}" class="ftab ${i === 0 ? 'active' : ''}" aria-pressed="${i === 0}">${f}</button>`).join('')}
          </div>
          <button type="button" class="neko-status" data-devices><span class="status-dot"></span>${ui.devices} · <span data-device-state>${ui.unset}</span></button>
        </div>
      </div>
    </section>
    <div class="wrap shop-main">
      <div class="plugin-grid">${view.cards(plugins, plugins[0]?.id, lang, ui)}</div>
      <aside class="inspector" aria-labelledby="ins-title">${view.desktopInspector(plugins[0], lang, ui)}</aside>
    </div>
  </main>
  ${footer(lang, true)}
  <dialog class="sheet-dialog" data-dialog="sheet" aria-labelledby="sheet-title">
    <div class="handle" aria-hidden="true"></div>
    <div class="sheet-toolbar">${languageSwitch(lang)}${close(ui)}</div>
    <div data-sheet-content></div>
  </dialog>
  <dialog class="settings-dialog" data-dialog="devices" aria-labelledby="devices-title">
    <div class="dialog-head"><h2 id="devices-title">${ui.devices}</h2>${close(ui)}</div>
    <p class="dialog-note">${ui.deviceHint}</p>
    <div data-device-list></div>
    <form data-device-form novalidate>
      <label>${ui.deviceUrl}<input name="url" type="url" required inputmode="url" placeholder="http://127.0.0.1:8000" autocomplete="off" maxlength="2048"></label>
      <label>${ui.deviceName}<input name="label" maxlength="48" autocomplete="off"></label>
      <p class="form-error" data-device-error role="alert" hidden></p>
      <div class="form-actions"><button class="btn btn-primary" type="submit">${ui.save}</button><button class="btn btn-secondary" type="button" data-clear-devices>${ui.clear}</button></div>
    </form>
  </dialog>
  <dialog class="settings-dialog" data-dialog="instructions" aria-labelledby="how-title">
    <div class="dialog-head"><h2 id="how-title">${ui.howTitle}</h2>${close(ui)}</div>
    <p>${ui.howIntro}</p>
    <div class="how-field"><span>${ui.howName}</span><strong data-how-name></strong></div>
    <details class="package-info">
      <summary>${ui.howAdvanced}</summary>
      <p>${ui.howSourceIntro}</p>
      <div class="how-field"><span>${ui.howSource}</span><code>${view.reg}</code><button type="button" class="btn btn-secondary" data-copy-source>${ui.copySource}</button></div>
      <div class="how-field"><span>${ui.packageId}</span><code data-how-id></code><button type="button" class="btn btn-secondary" data-copy-id>${ui.copyId}</button></div>
      <p>${ui.howTerminal}</p>
      <pre class="how-command"><code>git clone ${PLUGINS}.git
# ${ui.folder}: neko-plugins/plugins/<span data-how-path></span></code></pre>
    </details>
    <p class="dialog-note">${ui.trust}</p>
  </dialog>`;
}
