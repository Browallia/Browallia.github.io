(() => {
  'use strict';
  const root = document.querySelector('#site');
  const info = JSON.parse(document.querySelector('#site-info').textContent);
  const announce = document.querySelector('#announce');
  const preference = 'neko.site.lang';
  const valid = (lang) => lang === 'zh' || lang === 'en';
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) {
      try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); return true; }
      catch { return false; }
    },
  };
  const explicit = new URL(location.href).searchParams.get('lang');
  const saved = storage.get(preference);
  const browser = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
  const chinesePage = location.pathname.split('/').pop() === 'zh.html';
  const initial = valid(explicit) ? explicit : chinesePage ? 'zh' :
    valid(saved) ? saved : browser.startsWith('zh') ? 'zh' : 'en';
  if (valid(explicit) || chinesePage) storage.set(preference, initial);
  let lang = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
  const templates = { [lang === 'en' ? 'zh' : 'en']: document.querySelector('template[id^="site-"]') };
  // Store the initial markup before page scripts attach state or populate dialogs.
  templates[lang] = document.createElement('template');
  templates[lang].innerHTML = root.innerHTML;

  function setLanguage(next) {
    if (next !== lang) {
      root.replaceChildren(templates[next].content.cloneNode(true));
      lang = next;
    }
    const copy = info[lang];
    document.documentElement.lang = copy.attr;
    document.title = copy.title;
    document.querySelector('meta[name="description"]').content = copy.description;
    for (const [prop, value] of Object.entries({ title: copy.title, description: copy.description,
      image: copy.socialImage, url: copy.url, locale: lang === 'zh' ? 'zh_CN' : 'en_US', 'locale:alternate': lang === 'zh' ? 'en_US' : 'zh_CN' })) {
      document.querySelector(`meta[property="og:${prop}"]`).content = value;
    }
    document.querySelector('link[rel=canonical]').href = copy.url;
    // Plain file previews need explicit filenames rather than directory indexes.
    if (location.protocol === 'file:') {
      root.querySelectorAll('a[href]').forEach((a) => {
        const href = a.getAttribute('href');
        const [path, hash] = href.split('#', 2);
        if (['./', '../', 'plugins/'].includes(path)) a.href = `${path}index.html?lang=${lang}${hash ? `#${hash}` : ''}`;
      });
    }
  }
  setLanguage(initial);

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-lang]');
    if (!button || !valid(button.dataset.lang)) return;
    const next = button.dataset.lang;
    storage.set(preference, next);
    const url = new URL(location.href);
    if (location.protocol !== 'file:') {
      const directory = new URL('./', url);
      url.pathname = next === 'zh' ? new URL('zh.html', directory).pathname : directory.pathname;
    }
    url.searchParams.set('lang', next);
    try { history.replaceState(history.state, '', url); } catch { /* file protocol restrictions */ }
    if (next === lang) return;
    const dialog = button.closest('dialog')?.dataset.dialog;
    root.dispatchEvent(new Event('languagewillchange'));
    setLanguage(next);
    root.dispatchEvent(new CustomEvent('languagechange', { detail: { dialog } }));
    (dialog && root.querySelector(`dialog[data-dialog="${dialog}"][open] [data-lang="${next}"]`) ||
      root.querySelector(`.topbar [data-lang="${next}"]`))?.focus({ preventScroll: true });
  });

  async function copy(text, button) {
    const labels = info[lang];
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API may require HTTPS; keep the copy action working on LAN HTTP.
      const field = document.createElement('textarea');
      field.value = text;
      field.className = 'visually-hidden';
      field.readOnly = true;
      (button.closest('dialog') || document.body).append(field);
      field.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* access denied */ }
      field.remove();
      button.focus({ preventScroll: true });
      if (!ok) { announce.textContent = labels.copyFailed; return; }
    }
    announce.textContent = labels.copied;
    if (!button.isConnected || button.classList.contains('copied')) return;
    const label = button.querySelector('span') || button;
    const original = label.textContent;
    label.textContent = labels.copied;
    button.classList.add('copied');
    setTimeout(() => { label.textContent = original; button.classList.remove('copied'); }, 1600);
  }
  globalThis.NekoSite = { root, storage, copy, get lang() { return lang; }, get ui() { return info[lang].ui; } };
})();
