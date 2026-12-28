(() => {
  'use strict';
  const site = globalThis.NekoSite;
  const { root } = site;
  const queries = (selector) => [...root.querySelectorAll(selector)];
  let activeView = 0;
  let activeInstall = 0;
  let openFaqs = [];

  function showView(index, focus = false) {
    activeView = index;
    const tabs = queries('[data-view]');
    const panels = queries('[data-panel]');
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.classList.toggle('on', selected);
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
  }

  function showInstall(index, focus = false) {
    activeInstall = index;
    queries('[data-install]').forEach((tab, i) => {
      const selected = i === index;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
      if (selected && focus) tab.focus();
    });
  }

  root.addEventListener('languagewillchange', () => {
    openFaqs = queries('[data-faq][open]').map((el) => el.dataset.faq);
  });

  root.addEventListener('languagechange', () => {
    showView(activeView);
    showInstall(activeInstall);
    for (const el of queries('[data-faq]')) el.open = openFaqs.includes(el.dataset.faq);
  });

  root.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-view')) {
      const next = Number(button.dataset.view);
      if (next !== activeView) showView(next);
    } else if (button.hasAttribute('data-install')) {
      showInstall(Number(button.dataset.install));
    } else if (button.hasAttribute('data-copy-code')) {
      site.copy(button.parentElement.querySelector('code').textContent, button);
    }
  });

  root.addEventListener('keydown', (event) => {
    if (event.target.matches('[data-view]')) {
      const count = queries('[data-view]').length;
      const next = { ArrowLeft: (activeView + count - 1) % count, ArrowRight: (activeView + 1) % count, Home: 0, End: count - 1 };
      if (Object.hasOwn(next, event.key)) {
        event.preventDefault();
        showView(next[event.key], true);
      }
      return;
    }
    if (event.target.matches('[data-install]')) {
      const count = queries('[data-install]').length;
      const next = { ArrowLeft: (activeInstall + count - 1) % count, ArrowRight: (activeInstall + 1) % count, Home: 0, End: count - 1 };
      if (Object.hasOwn(next, event.key)) {
        event.preventDefault();
        showInstall(next[event.key], true);
      }
    }
  });

  showView(activeView);
  showInstall(activeInstall);
})();
