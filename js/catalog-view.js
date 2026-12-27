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
  const idPattern = /^neko-plugin-[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const versionPattern = /^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/;
  const hashPattern = /^[a-f0-9]{64}$/;
  const catalogIcons = ['heart', 'palette', 'bell', 'globe', 'sliders', 'code', 'store'];
  const text = (v) => typeof v === 'string' && v.trim() && v.length <= 1000;
  const strings = (v) => Array.isArray(v) && v.length <= 64 && v.every(text);
  const bilingual = (v, test) => v && test(v.zh) && test(v.en);

  // The wire format is the snapshot shape. Also accept registry-shaped entries
  // for unchanged bundled releases; never reuse old permissions for a new version.
  function reconcile(body, snapshot) {
    if (!Array.isArray(body?.plugins) || !body.plugins.length || body.plugins.length > 100) return null;
    const current = new Map(snapshot.map((p) => [p.id, p]));
    const seen = new Set();
    const merged = new Map(current);
    for (const entry of body.plugins) {
      if (!entry || typeof entry.id !== 'string' || !idPattern.test(entry.id) || seen.has(entry.id)) return null;
      seen.add(entry.id);
      const prev = current.get(entry.id);
      const version = entry.version ?? entry.latest_version;
      if (prev && (version === undefined || version === prev.version) &&
          (entry.sha256 === undefined || entry.sha256 === prev.sha256)) {
        merged.set(entry.id, { ...prev, downloads: count(entry.downloads) });
        continue;
      }
      if (typeof version !== 'string' || !versionPattern.test(version) ||
          typeof entry.sha256 !== 'string' || !hashPattern.test(entry.sha256) ||
          typeof entry.min_pa_version !== 'string' || !versionPattern.test(entry.min_pa_version) ||
          !text(entry.author) || !text(entry.license) || !['static_theme', 'python_inproc'].includes(entry.runtime_type) ||
          !strings(entry.permissions) || (entry.runtime_type === 'static_theme' && entry.permissions.length) ||
          !bilingual(entry.name, text) || !bilingual(entry.description, text) || !bilingual(entry.tags, strings) ||
          ![1, 2, 3, 4].includes(entry.category) || entry.download_url !== `dist/${entry.id}-${version}.tar.gz`) return null;
      merged.set(entry.id, { ...entry, version, icon: catalogIcons.includes(entry.icon) ? entry.icon : 'store',
        downloads: count(entry.downloads), remote: true });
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
    return base && idPattern.test(id) ? `${base}/#plugins/import?source=official&id=${encodeURIComponent(id)}` : null;
  }

  function cards(plugins, selected, lang, ui) {
    if (!plugins.length) return `<p class="no-results">${ui.empty}</p>`;
    return plugins.map((p) => `<article class="pcard ${p.id === selected ? 'selected' : ''}" data-card="${p.id}">
      <div class="pcard-head"><div class="pcard-title"><span class="pcard-icon">${icon[p.icon]}</span>
        <h3><button class="card-pick" type="button" data-pick="${p.id}" aria-pressed="${p.id === selected}">${esc(p.name[lang])}</button></h3></div>
        <span class="pcard-ver mono">v${esc(p.version)}</span></div>
      <p class="pcard-desc">${esc(p.description[lang])}</p>
      <div class="pcard-tags">${p.tags[lang].slice(0, 2).map((t, i) => `<span class="ptag ${!p.permissions.length && i === 0 ? 'zero' : ''}">${esc(t)}</span>`).join('')}</div>
      <div class="pcard-foot"><div class="pcard-meta mono"><span class="author">${esc(p.author)}</span>${icon.checkCircle}${downloadCount(p, lang)}</div>
        <button class="import-btn" type="button" data-install-plugin="${p.id}" aria-label="${ui.install}: ${esc(p.name[lang])}">${ui.install}</button></div>
      </article>`).join('');
  }

  // Group actual manifest strings for readability, preserving each declaration verbatim.
  function permissionGroups(p, ui) {
    const groups = [[], [], [], []];
    for (const permission of p.permissions) {
      const group = /^(network:|http:)/.test(permission) ? 0 : /^(storage:|host:)/.test(permission) ? 1 : permission.startsWith('secrets:') ? 2 : 3;
      groups[group].push(permission);
    }
    return groups.map((items, i) => items.length ? `<div class="perm-row">${icon.shield}<div>
      <strong>${ui.groups[i]}</strong><ul class="perm-tokens">${items.map((item) => `<li><code>${esc(item)}</code></li>`).join('')}</ul>
    </div></div>` : '').join('') || `<p class="no-perms">${ui.none}</p>`;
  }
  function inspector(p, lang, ui, device, { compact = false } = {}) {
    if (!p) return `<div class="ins-body"><p>${ui.choose}</p></div>`;
    const link = importUrl(device, p.id);
    const preview = p.id === 'neko-plugin-apple-health' ? `<div class="ins-preview">
      <div class="ins-preview-top"><span>${ui.previewTitle} · ${ui.sample}</span><span class="mono">07:30</span></div>
      <div class="ins-swatch-bar">${ui.previewMetrics.map((m) => `<div class="ins-metric"><span>${m.k}</span><strong class="mono">${m.v}</strong></div>`).join('')}</div>
    </div>` : '';
    return `<div class="ins-body">
      <div class="ins-head"><span class="pcard-icon">${icon[p.icon]}</span><h2 id="${compact ? 'sheet-title' : 'ins-title'}">${esc(p.name[lang])}</h2></div>
      <div class="ins-meta mono"><span>${esc(p.author)}${downloadCount(p, lang)} · v${esc(p.version)} · Neko ≥ ${esc(p.min_pa_version)}</span>
        <a href="${repo}/tree/main/plugins/${p.id}">${ui.sourceLink}</a></div>
      ${compact ? preview : ''}
      <div class="ins-sec-title">${p.remote ? ui.remotePerm : ui.localPerm}</div>
      <div class="perm-list">${permissionGroups(p, ui)}</div>
      <details class="package-info"><summary>${ui.metadata}</summary>
        <p>${esc(p.description[lang])}</p>
        <dl class="mono"><dt>ID</dt><dd>${p.id}</dd><dt>${ui.runtime}</dt><dd>${esc(p.runtime_type)}</dd>
        <dt>${ui.license}</dt><dd>${esc(p.license)}</dd><dt>SHA-256</dt><dd>${esc(p.sha256)}</dd></dl>
        <a href="${raw}${esc(p.download_url)}">${ui.archive} ↗</a>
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
  globalThis.CatalogView = { cards, desktopInspector, inspector, baseUrl, importUrl, reconcile, reg, esc };
})();
