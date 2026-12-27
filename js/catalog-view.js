(() => {
  'use strict';
  const icon = globalThis.NekoIcons;
  const repo = 'https://github.com/Browallia/neko-plugins';
  const raw = 'https://raw.githubusercontent.com/Browallia/neko-plugins/main/';
  const reg = `${raw}registry.json`;
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const count = (downloads) => Number.isSafeInteger(downloads) && downloads > 0 ? downloads : null;
  function downloadCount(p, lang) {
    return count(p.downloads) ? `<span>· ↓ ${new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }).format(p.downloads).toLowerCase()}</span>` : '';
  }
  const idPattern = /^[a-z0-9][a-z0-9-]{2,47}$/;
  const versionPattern = /^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?(?:\+[a-zA-Z0-9.-]+)?$/;
  const hashPattern = /^[a-f0-9]{64}$/;
  const catalogIcons = ['heart', 'palette', 'bell', 'globe', 'sliders', 'code', 'store'];
  const categories = ['health-data', 'static-themes', 'alerts-tunnel', 'models-dev'];
  const text = (value) => typeof value === 'string' && value.trim();
  const strings = (value) => Array.isArray(value) && value.every(text);
  const localized = (zh, en, field) => ({ zh: zh[field], en: en[field] });
  const validLocale = (locale) => locale && text(locale.name) && text(locale.summary) &&
    text(locale.category_label) && strings(locale.permissions_summary);
  const sameRelease = (entry, previous) => previous &&
    entry.version === previous.version && entry.sha256 === previous.sha256;

  function readCatalog(body) {
    if (body?.catalog_version !== '1.0' || body.default_locale !== 'zh-CN' ||
        !Array.isArray(body.plugins) || !body.plugins.length) return null;
    const plugins = new Map();
    for (const entry of body.plugins) {
      if (!entry || typeof entry.id !== 'string' || !idPattern.test(entry.id) ||
          plugins.has(entry.id) || entry.official !== true) return null;
      const { id, version, min_pa_version, sha256, author, download_url } = entry;
      const zh = entry.i18n?.['zh-CN'];
      const en = entry.i18n?.en;
      const category = categories.indexOf(entry.category) + 1;
      if (typeof version !== 'string' || !versionPattern.test(version) ||
          typeof min_pa_version !== 'string' || !versionPattern.test(min_pa_version) ||
          typeof sha256 !== 'string' || !hashPattern.test(sha256) || !text(author) || !category ||
          !validLocale(zh) || !validLocale(en) ||
          download_url !== `${raw}dist/${encodeURIComponent(`${id}-${version}.tar.gz`)}`) return null;

      plugins.set(id, { id, version, min_pa_version, sha256, author, download_url, category,
        name: localized(zh, en, 'name'), upstreamSummary: localized(zh, en, 'summary'),
        upstreamCategory: localized(zh, en, 'category_label'),
        permissions: localized(zh, en, 'permissions_summary'), downloads: count(entry.downloads), icon: 'store' });
    }
    return plugins;
  }

  function bundledPlugins(snapshot) {
    const plugins = readCatalog(snapshot);
    if (!plugins) throw new Error('Invalid bundled catalog');
    return [...plugins.values()].map((plugin) => {
      const { icon, tags, name, description, marketName, runtime_type, license } = snapshot.presentation?.[plugin.id] ?? {};
      return { ...plugin, icon: catalogIcons.includes(icon) ? icon : plugin.icon, tags, displayName: name, description, marketName,
        runtime_type, license };
    });
  }

  function reconcile(body, snapshot) {
    const remote = readCatalog(body);
    if (!remote) return null;
    const merged = new Map(snapshot.map((plugin) => [plugin.id, plugin]));
    for (const [id, entry] of remote) {
      const previous = merged.get(id);
      const verified = sameRelease(entry, previous);
      merged.set(id, { ...entry, icon: previous?.icon ?? entry.icon, tags: previous?.tags, description: previous?.description,
        displayName: previous?.displayName, marketName: verified ? previous.marketName : undefined,
        runtime_type: verified ? previous.runtime_type : undefined,
        license: verified ? previous.license : undefined, remotePackage: !verified });
    }
    return [...merged.values()];
  }

  function baseUrl(value) {
    if (typeof value !== 'string' || !/^https?:\/\/[^/\\\s]/i.test(value.trim()) || /[\\\s?#]/u.test(value.trim())) return null;
    try {
      const url = new URL(value.trim());
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password || url.search || url.hash) return null;
      return url.href.replace(/\/+$/, '');
    } catch { return null; }
  }
  function importUrl(value, id) {
    const base = baseUrl(value);
    return base && typeof id === 'string' && idPattern.test(id) ? `${base}/#plugins/import?source=official&id=${encodeURIComponent(id)}` : null;
  }

  function description(p, lang, ui) {
    return p.description?.[lang] ?? ui.catalogFallback[p.category - 1];
  }

  function tags(p, lang, ui) {
    return p.tags?.[lang] ?? [ui.catalogCategories[p.category - 1]];
  }

  function pluginName(p, lang) {
    return p.displayName?.[lang] ?? p.name[lang];
  }

  function cards(plugins, selected, lang, ui) {
    if (!plugins.length) return `<p class="no-results">${ui.empty}</p>`;
    return plugins.map((p) => `<article class="pcard ${p.id === selected ? 'selected' : ''}" data-card="${p.id}">
      <div class="pcard-head"><div class="pcard-title"><span class="pcard-icon">${icon[p.icon]}</span>
        <h3><button class="card-pick" type="button" data-pick="${p.id}" aria-pressed="${p.id === selected}">${esc(pluginName(p, lang))}</button></h3></div>
        <span class="pcard-ver mono">v${esc(p.version)}</span></div>
      <p class="pcard-desc">${esc(description(p, lang, ui))}</p>
      <div class="pcard-tags">${tags(p, lang, ui).slice(0, 2).map((t, i) => `<span class="ptag ${p.runtime_type === 'static_theme' && i === 0 ? 'zero' : ''}">${esc(t)}</span>`).join('')}</div>
      <div class="pcard-foot"><div class="pcard-meta mono"><span class="author">${esc(p.author)}</span>${icon.checkCircle}${downloadCount(p, lang)}</div>
        <button class="import-btn" type="button" data-install-plugin="${p.id}" aria-label="${ui.install}: ${esc(pluginName(p, lang))}">${ui.install}</button></div>
      </article>`).join('');
  }

  function permissions(p, lang, ui) {
    const labels = new Set(p.permissions[lang].map((summary) => {
      const code = summary.split(' — ', 1)[0].replace(/^events[.:]subscribe(?::.*)?$/, 'events:subscribe');
      return Object.hasOwn(ui.permissionLabels, code) ? ui.permissionLabels[code] : ui.unknownPermission;
    }));
    const none = p.runtime_type === 'static_theme' ? ui.appearanceOnly : ui.noPermissions;
    return labels.size ? `<ul class="perm-tokens">${[...labels].map((label) => `<li>${esc(label)}</li>`).join('')}</ul>` :
      `<p class="no-perms">${none}</p>`;
  }
  function inspector(p, lang, ui, device, { compact = false } = {}) {
    if (!p) return `<div class="ins-body"><p>${ui.choose}</p></div>`;
    const link = importUrl(device, p.id);
    const preview = p.id === 'neko-plugin-apple-health' ? `<div class="ins-preview">
      <div class="ins-preview-top"><span>${ui.previewTitle} · ${ui.sample}</span><span class="mono">07:30</span></div>
      <div class="ins-swatch-bar">${ui.previewMetrics.map((m) => `<div class="ins-metric"><span>${m.k}</span><strong class="mono">${m.v}</strong></div>`).join('')}</div>
    </div>` : '';
    return `<div class="ins-body">
      <div class="ins-head"><span class="pcard-icon">${icon[p.icon]}</span><h2 id="${compact ? 'sheet-title' : 'ins-title'}">${esc(pluginName(p, lang))}</h2></div>
      <div class="ins-meta mono"><span>${esc(p.author)}${p.downloads ? ` ${downloadCount(p, lang)}` : ''} · v${esc(p.version)} · ${ui.requiresNeko.replace('{version}', esc(p.min_pa_version))}</span></div>
      <p class="ins-description">${esc(description(p, lang, ui))}</p>
      ${compact ? preview : ''}
      <div class="ins-sec-title">${ui.permissions}</div>
      <div class="perm-list">${permissions(p, lang, ui)}</div>
      <details class="package-info" data-id="${p.id}"><summary>${ui.metadata}</summary>
        <p>${p.remotePackage ? ui.remotePackage : ui.verified}</p>
        ${!p.description ? `<p>${esc(p.upstreamSummary[lang])}</p>` : ''}
        <dl class="mono"><dt>${ui.packageId}</dt><dd>${p.id}</dd>
        ${p.runtime_type ? `<dt>${ui.runtime}</dt><dd>${esc(p.runtime_type)}</dd>` : ''}
        ${p.license ? `<dt>${ui.license}</dt><dd>${esc(p.license)}</dd>` : ''}<dt>${ui.fingerprint}</dt><dd>${esc(p.sha256)}</dd></dl>
        ${p.permissions[lang].length ? `<p>${ui.permissionDetails}</p><ul>${p.permissions[lang].map((summary) => `<li>${esc(summary)}</li>`).join('')}</ul>` : ''}
        <a href="${esc(p.download_url)}">${ui.archive} ↗</a> · <a href="${repo}/tree/main/plugins/${p.id}">${ui.sourceLink}</a>
      </details>
      <div class="target-row"><span class="target-label">${ui.targetLabel}</span><button type="button" class="target-val mono" data-devices>${link ? `<span class="online-dot"></span>${esc(device)}` : ui.unset}</button></div>
      ${link ? `<a class="btn btn-primary ins-cta" href="${esc(link)}" target="_top" data-import>${ui.primary} ↗</a>` :
        `<button type="button" class="btn btn-primary ins-cta" data-devices>${ui.configure}</button>`}
      ${link ? `<p class="import-note">${ui.compatibility}</p>` : ''}
      <button type="button" class="ins-sub-cta" data-instructions>${ui.secondary}</button>
    </div>`;
  }
  function desktopInspector(p, lang, ui, device) {
    if (p?.id !== 'neko-plugin-apple-health') return inspector(p, lang, ui, device);
    return `<div class="ins-preview">
      <div class="ins-preview-top"><span>${ui.previewTitle} · ${ui.sample}</span><span class="mono">07:30</span></div>
      <div class="ins-swatch-bar">${ui.previewMetrics.map((m) => `<div class="ins-metric"><span>${m.k}</span><strong class="mono">${m.v}</strong></div>`).join('')}</div>
    </div>${inspector(p, lang, ui, device)}`;
  }
  globalThis.CatalogView = { cards, desktopInspector, inspector, baseUrl, importUrl, bundledPlugins, readCatalog, reconcile, reg, esc };
})();
