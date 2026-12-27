(() => {
  'use strict';
  const site = globalThis.NekoSite;
  const { root } = site;
  const queries = (selector) => [...root.querySelectorAll(selector)];
  const views = ['hero-showcase', 'tide-wiki-graph', 'tide-subtask-board'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeView = 0;
  let activeInstall = 0;
  let playing = !motion.matches;
  let openFaqs = [];
  let timer;

  function showView(index) {
    activeView = index;
    const tabs = queries('[data-view]');
    for (const [i, button] of tabs.entries()) {
      button.classList.toggle('on', i === index);
      button.setAttribute('aria-pressed', i === index);
    }
    const img = root.querySelector('.stage-img');
    const src = `assets/${views[index]}${site.lang === 'en' ? '-en' : ''}.webp`;
    if (img.getAttribute('src') !== src) img.src = src;
    img.alt = tabs[index].textContent;
  }
  function cycle() {
    clearInterval(timer);
    const button = root.querySelector('[data-cycle]');
    button.querySelector('[data-cycle-label]').textContent = playing ? site.ui.pause : site.ui.play;
    button.querySelector('[data-cycle-icon]').textContent = playing ? 'Ⅱ' : '▶';
    button.classList.toggle('playing', playing);
    if (playing && !document.hidden) timer = setInterval(() => showView((activeView + 1) % views.length), 10000);
  }
  function showInstall(index, focus = false) {
    activeInstall = index;
    queries('[data-install]').forEach((tab, i) => {
      const selected = i === index;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
      if (selected && focus) tab.focus();
    });
  }
  root.addEventListener('languagewillchange', () => { openFaqs = queries('[data-faq][open]').map((el) => el.dataset.faq); });
  root.addEventListener('languagechange', () => {
    showView(activeView);
    showInstall(activeInstall);
    for (const el of queries('[data-faq]')) el.open = openFaqs.includes(el.dataset.faq);
    cycle();
  });
  root.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-view')) {
      playing = false;
      showView(Number(button.dataset.view));
      cycle();
    } else if (button.hasAttribute('data-cycle')) {
      playing = !playing;
      cycle();
    } else if (button.hasAttribute('data-install')) showInstall(Number(button.dataset.install));
    else if (button.hasAttribute('data-copy-code')) site.copy(button.parentElement.querySelector('code').textContent, button);
  });
  root.addEventListener('keydown', (event) => {
    if (!event.target.matches('[data-install]')) return;
    const count = queries('[data-install]').length;
    const next = { ArrowLeft: (activeInstall + count - 1) % count, ArrowRight: (activeInstall + 1) % count, Home: 0, End: count - 1 };
    if (Object.hasOwn(next, event.key)) {
      event.preventDefault();
      showInstall(next[event.key], true);
    }
  });
  document.addEventListener('visibilitychange', cycle);
  motion.addEventListener('change', (event) => { if (event.matches) { playing = false; cycle(); } });
  cycle();
})();
