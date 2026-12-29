(() => {
  'use strict';
  const { root, storage } = NekoSite;
  const values = NekoMetaValues;
  const baseline = JSON.parse(document.querySelector('#site-meta').textContent);
  const key = 'neko.site.live-meta.v1';
  const ttl = 15 * 60_000;
  const backoff = 30 * 60_000;
  let saved;
  try { saved = JSON.parse(storage.get(key)); } catch { /* Cache can be cleared or corrupted. */ }
  const cache = {};
  const live = { ...baseline };
  const catalogOk = body => CatalogView.readCatalog(body) ? body : null;
  const clock = Date.now;
  const validUntil = (until, maxAge) => Number.isSafeInteger(until) && until > clock() && until <= clock() + maxAge;
  let blockedUntil = validUntil(saved?.blockedUntil, 24 * 3600_000) ? saved.blockedUntil : 0;
  const checks = {
    release: [body => values.release(body, baseline.version), body => values.fromRelease(body, baseline.version), `${values.api}/releases/latest`],
    stars: [values.stars, body => values.stars(body?.stargazers_count), values.api],
    catalog: [catalogOk, catalogOk, values.catalogUrl],
  };

  function apply() {
    const lang = NekoSite.lang;
    const text = (selector, value) => root.querySelectorAll(`[data-neko-${selector}]`)
      .forEach(node => { node.textContent = value; });
    text('version', live.version);
    text('stars', live.stars > 0 ? new Intl.NumberFormat(lang).format(live.stars) : '');
    root.querySelectorAll('[data-neko-stars-group]').forEach(node => { node.hidden = !(live.stars > 0); });
    text('plugins-count', new Intl.NumberFormat(lang).format(live.pluginsCount));
    root.querySelectorAll('[data-neko-release-url]').forEach(node => { node.href = live.releaseUrl; });
    root.querySelectorAll('[data-neko-release-date]').forEach(node => {
      node.dateTime = live.releaseDate;
      node.textContent = values.dateText(live.releaseDate, lang);
    });
  }

  function use(name, data) {
    if (name === 'release') Object.assign(live, data);
    if (name === 'stars') live.stars = data;
    if (name === 'catalog') live.pluginsCount = data.plugins.length;
    apply();
  }

  function persist() {
    try { storage.set(key, JSON.stringify({ ...cache, blockedUntil })); } catch { /* Keep the current session usable. */ }
  }

  function rateLimit(response) {
    const now = clock();
    const reset = Number(response.headers.get('X-RateLimit-Reset')) * 1000;
    const retryHeader = response.headers.get('Retry-After');
    const retrySeconds = Number(retryHeader);
    const retry = Number.isFinite(retrySeconds) ? now + retrySeconds * 1000 : Date.parse(retryHeader);
    const next = Math.max(reset || 0, retry || 0);
    blockedUntil = Math.max(blockedUntil, next > now ? Math.min(next, now + 24 * 3600_000) : now + backoff);
    persist();
  }

  async function refresh(name) {
    const [validate, parse, url] = checks[name];
    const previous = saved?.[name];
    const data = validate(previous?.data);
    const etag = typeof previous?.etag === 'string' && /^(?:W\/)?"[\x21\x23-\x7e]{1,128}"$/.test(previous.etag)
      ? previous.etag : null;
    if (data !== null) {
      cache[name] = { data, etag, until: previous.until };
      if (validUntil(previous.until, ttl)) {
        use(name, data);
        return data;
      }
    }
    const github = name !== 'catalog';
    if (!/^https?:$/.test(location.protocol) || (github && blockedUntil > clock())) return null;
    try {
      const response = await fetch(url, {
        headers: github && data !== null && etag ? { 'If-None-Match': etag } : undefined,
        signal: AbortSignal.timeout(3500), credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
      });
      if (github && [403, 429].includes(response.status)) rateLimit(response);
      const result = response.status === 304 ? data : response.ok ? parse(await response.json()) : null;
      if (result === null) return null;
      cache[name] = { data: result, etag: response.headers.get('ETag') || (response.status === 304 ? etag : null), until: clock() + ttl };
      persist();
      use(name, result);
      return result;
    } catch { return null; }
  }

  root.addEventListener('languagechange', apply);
  globalThis.NekoLiveMeta = { catalog: refresh('catalog') };
  void refresh('release').then(() => refresh('stars'));
})();
