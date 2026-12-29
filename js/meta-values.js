(() => {
  'use strict';
  const repo = 'https://github.com/Browallia/neko-agent';
  const api = 'https://api.github.com/repos/Browallia/neko-agent';
  const catalogUrl = 'https://raw.githubusercontent.com/Browallia/neko-plugins/main/catalog.json';
  const tag = /^v(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;
  function parts(version) {
    const match = typeof version === 'string' && tag.exec(version);
    return match && match[0] === version ? match.slice(1).map(Number) : null;
  }
  function atLeast(version, baseline) {
    const next = parts(version);
    const previous = parts(baseline);
    if (!next || !previous) return false;
    const diff = next.findIndex((number, i) => number !== previous[i]);
    return diff === -1 || next[diff] > previous[diff];
  }
  function release(body, baseline) {
    const { version, releaseDate, releaseUrl } = body ?? {};
    if (!atLeast(version, baseline) || releaseUrl !== `${repo}/releases/tag/${version}` ||
        typeof releaseDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(releaseDate)) return null;
    const parsed = new Date(releaseDate);
    if (!Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== releaseDate) return null;
    return { version, releaseDate, releaseUrl };
  }
  function fromRelease(body, baseline) {
    const date = body?.published_at;
    if (body?.draft !== false || body.prerelease !== false || typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(date) || !Number.isFinite(Date.parse(date))) return null;
    return release({ version: body.tag_name, releaseDate: date.slice(0, 10), releaseUrl: body.html_url }, baseline);
  }
  const stars = (value) => Number.isSafeInteger(value) && value >= 0 ? value : null;
  const dateText = (date, locale) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));
  globalThis.NekoMetaValues = { api, catalogUrl, release, fromRelease, stars, dateText };
})();
