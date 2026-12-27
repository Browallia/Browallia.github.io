(() => {
  'use strict';
  const site = globalThis.NekoSite;
  const { root, storage } = site;
  const view = globalThis.CatalogView;
  const find = (selector) => root.querySelector(selector);
  const all = (selector) => root.querySelectorAll(selector);
  const sheetViewport = matchMedia('(max-width: 760px)');
  const key = 'neko.site.devices.v1';
  const snapshot = view.bundledPlugins(JSON.parse(document.querySelector('#catalog-snapshot').textContent));
  let plugins = snapshot;
  let query = '';
  let category = 0;
  let selectedId = plugins[0].id;
  let openerId = '';
  let devices = readAddresses();

  function readAddresses() {
    try {
      const saved = JSON.parse(storage.get(key));
      const entries = Array.isArray(saved?.entries) ? saved.entries.flatMap((item) => {
        const url = view.baseUrl(item?.url);
        return url ? [{ url, label: typeof item.label === 'string' ? item.label.slice(0, 48) : '' }] : [];
      }) : [];
      return { entries, active: entries.some((entry) => entry.url === saved?.active) ? saved.active : '' };
    } catch { return { entries: [], active: '' }; }
  }
  function saveAddresses() {
    storage.set(key, devices.entries.length ? JSON.stringify(devices) : null);
    renderInspector();
    renderAddresses();
  }
  function matches() {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return plugins.filter((p) => {
      if (category && category !== p.category) return false;
      const haystack = [p.id, p.author, p.marketName, p.name.en, p.name.zh, p.displayName?.en, p.displayName?.zh,
        p.upstreamSummary.en, p.upstreamSummary.zh, p.upstreamCategory.en, p.upstreamCategory.zh,
        p.description?.en, p.description?.zh, ...(p.tags?.en ?? []), ...(p.tags?.zh ?? []),
        site.ui.catalogCategories[p.category - 1], site.ui.catalogFallback[p.category - 1]].join(' ').toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
  }
  const selected = () => plugins.find((p) => p.id === selectedId);
  const dialog = (name) => find(`dialog[data-dialog="${name}"]`);

  function renderCards({ chooseVisible = false } = {}) {
    const visible = matches();
    if (chooseVisible && !visible.some((p) => p.id === selectedId)) selectedId = visible[0]?.id || '';
    const focused = document.activeElement;
    const focusKey = focused?.dataset?.pick ? 'pick' : focused?.dataset?.installPlugin ? 'install-plugin' : '';
    const focusId = focused?.dataset?.pick || focused?.dataset?.installPlugin;
    find('.plugin-grid').innerHTML = view.cards(visible, selectedId, site.lang, site.ui);
    if (focusKey && visible.some((p) => p.id === focusId)) find(`[data-${focusKey}="${focusId}"]`)?.focus({ preventScroll: true });
  }
  function renderInspector() {
    const p = selected();
    const desktop = find('.inspector');
    const sheet = find('[data-sheet-content]');
    const ui = site.ui;
    const focused = document.activeElement;
    const inspector = sheet.contains(focused) ? sheet : desktop.contains(focused) ? desktop : null;
    const action = inspector && ['data-import', 'data-instructions', 'data-devices'].find((attr) => focused.hasAttribute(attr));
    const opened = ['.inspector', '[data-sheet-content]'].filter((selector) => find(`${selector} .package-info[data-id="${p?.id || ''}"][open]`));
    desktop.innerHTML = view.desktopInspector(p, site.lang, ui, devices.active);
    if (p) desktop.setAttribute('aria-labelledby', 'ins-title'); else desktop.removeAttribute('aria-labelledby');
    if (dialog('sheet').open) sheet.innerHTML = view.inspector(p, site.lang, ui, devices.active, { compact: true });
    else sheet.replaceChildren();
    for (const selector of ['.inspector', '[data-sheet-content]']) {
      const details = find(`${selector} .package-info`);
      if (details && opened.includes(selector)) details.open = true;
    }
    if (action) (inspector.querySelector(`[${action}]`) || inspector.querySelector('.ins-cta'))?.focus({ preventScroll: true });
    find('.neko-status').classList.toggle('configured', Boolean(devices.active));
    find('[data-device-state]').textContent = devices.active ? ui.configured : ui.unset;
  }
  function refreshResults(chooseVisible = false) {
    renderCards({ chooseVisible });
    renderInspector();
  }
  function openSheet() {
    const sheet = dialog('sheet');
    if (!selected() || sheet.open) return;
    find('[data-sheet-content]').innerHTML = view.inspector(selected(), site.lang, site.ui, devices.active, { compact: true });
    sheet.showModal();
  }
  function select(id) {
    if (!plugins.some((p) => p.id === id)) return;
    selectedId = id;
    for (const el of all('[data-card]')) {
      const active = id === el.dataset.card;
      el.classList.toggle('selected', active);
      el.querySelector('[data-pick]').setAttribute('aria-pressed', active);
    }
    renderInspector();
    if (sheetViewport.matches) { openerId = id; openSheet(); }
  }
  function renderAddresses() {
    const ui = site.ui;
    const esc = view.esc;
    find('[data-device-list]').innerHTML = devices.entries.length ? `<ul class="devices-list" aria-label="${ui.deviceList}">${devices.entries.map((entry, index) => `
      <li><button type="button" class="device-pick" data-device-index="${index}" aria-pressed="${entry.url === devices.active}">
        <strong>${esc(entry.label || entry.url)}</strong>${entry.label ? `<span class="mono">${esc(entry.url)}</span>` : ''}
        ${entry.url === devices.active ? `<small>${ui.active}</small>` : ''}</button>
        <button type="button" class="device-remove" data-remove-index="${index}" aria-label="${ui.remove}: ${esc(entry.label || entry.url)}">${ui.remove}</button></li>`).join('')}</ul>` :
      `<p class="dialog-note">${ui.noDevices}</p>`;
    find('[data-clear-devices]').disabled = !devices.entries.length;
  }
  function updateCategory() {
    for (const button of all('[data-category]')) {
      const active = Number(button.dataset.category) === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active);
    }
  }

  root.addEventListener('languagewillchange', () => { if (dialog('sheet').open) dialog('sheet').close(); });
  root.addEventListener('languagechange', (event) => {
    find('[data-search]').value = query;
    updateCategory();
    refreshResults();
    if (event.detail.dialog === 'sheet' && sheetViewport.matches) openSheet();
  });
  sheetViewport.addEventListener('change', (event) => { if (!event.matches && dialog('sheet').open) dialog('sheet').close(); });
  root.addEventListener('close', (event) => {
    if (!event.target.isConnected || event.target.open) return;
    if (event.target.dataset.dialog === 'sheet' && openerId) find(`[data-pick="${openerId}"]`)?.focus({ preventScroll: true });
  }, true);
  root.addEventListener('input', ({ target }) => {
    if (target.matches('[data-search]')) { query = target.value; refreshResults(true); }
    if (target.name === 'url') {
      target.removeAttribute('aria-invalid');
      find('[data-device-error]').hidden = true;
    }
  });
  root.addEventListener('click', (event) => {
    const target = event.target;
    if (target.matches('dialog')) {
      const r = target.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) target.close();
      return;
    }
    const button = target.closest('button');
    if (button?.hasAttribute('data-category')) {
      category = Number(button.dataset.category);
      updateCategory();
      refreshResults(true);
    } else if (button?.hasAttribute('data-close')) button.closest('dialog').close();
    else if (button?.hasAttribute('data-devices')) {
      renderAddresses();
      dialog('devices').showModal();
    } else if (button?.hasAttribute('data-clear-devices')) {
      devices = { entries: [], active: '' };
      const form = find('[data-device-form]');
      form.reset();
      form.elements.url.removeAttribute('aria-invalid');
      find('[data-device-error]').hidden = true;
      saveAddresses();
      form.elements.url.focus();
    } else if (button?.hasAttribute('data-remove-index')) {
      const [removed] = devices.entries.splice(Number(button.dataset.removeIndex), 1);
      if (removed?.url === devices.active) devices.active = '';
      saveAddresses();
      find('[data-device-form]').elements.url.focus();
    } else if (button?.hasAttribute('data-device-index')) {
      devices.active = devices.entries[Number(button.dataset.deviceIndex)].url;
      saveAddresses();
      dialog('devices').close();
    } else if (button?.hasAttribute('data-instructions') && selected()) {
      find('[data-how-name]').textContent = selected().marketName ?? selected().name[site.lang];
      find('[data-how-id]').textContent = selectedId;
      find('[data-how-path]').textContent = selectedId;
      dialog('instructions').showModal();
    } else if (button?.hasAttribute('data-copy-source')) site.copy(view.reg, button);
    else if (button?.hasAttribute('data-copy-id')) site.copy(selectedId, button);
    else if (target.closest('[data-card]')) select(target.closest('[data-card]').dataset.card);
  });
  root.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches('[data-device-form]')) return;
    event.preventDefault();
    const input = form.elements.url;
    const url = view.baseUrl(input.value);
    if (!url) {
      const message = find('[data-device-error]');
      message.textContent = site.ui.badUrl;
      message.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    devices.entries = devices.entries.filter((entry) => entry.url !== url);
    devices.entries.push({ url, label: form.elements.label.value.trim() });
    devices.active = url;
    form.reset();
    saveAddresses();
    dialog('devices').close();
  });
  renderInspector();

  // The full bundled snapshot is in the initial HTML. This is optional enrichment only.
  async function refreshCatalog() {
    try {
      const response = await fetch('https://raw.githubusercontent.com/Browallia/neko-plugins/main/catalog.json', {
        signal: AbortSignal.timeout(3500), credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
      });
      if (!response.ok) return;
      const next = view.reconcile(await response.json(), snapshot);
      if (next) { plugins = next; refreshResults(); }
    } catch { /* timeout, offline, CORS or invalid JSON: keep the bundled data */ }
  }
  refreshCatalog();
})();
