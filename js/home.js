(() => {
  'use strict';
  const site = globalThis.NekoSite;
  const { root } = site;
  const queries = (selector) => [...root.querySelectorAll(selector)];
  let activeView = 0;
  let activeInstall = 0;
  let openFaqs = [];

  let demo;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && demo?.media === entry.target) pauseDemo(false);
  }) : null;

  function controls(panel, playing, still) {
    for (const button of panel.querySelectorAll('[data-demo-toggle]')) {
      button.setAttribute('aria-pressed', playing);
      button.replaceChildren();
      button.insertAdjacentHTML('afterbegin', playing ? NekoIcons.pause : NekoIcons.play);
      const label = document.createElement('span');
      label.textContent = playing ? site.ui.pause : button.matches('.demo-play') ? site.ui.play : site.ui.demo;
      button.append(label);
    }
    panel.querySelector('[data-demo-still]').setAttribute('aria-pressed', still);
  }

  function pauseDemo(showStill) {
    if (!demo) return;
    const { panel, media, video } = demo;
    demo.requested = false;
    video.pause();
    media.removeAttribute('data-playing');
    const still = showStill || video.readyState < 2;
    media.toggleAttribute('data-paused', !still);
    controls(panel, false, still);
    if (showStill) {
      observer?.unobserve(media);
      video.remove();
      demo = undefined;
    }
  }

  async function toggleDemo(panel) {
    if (demo?.requested) {
      pauseDemo(false);
      return;
    }
    if (!demo) {
      const media = panel.querySelector('[data-demo-media]');
      const video = media.querySelector('template').content.firstElementChild.cloneNode(true);
      media.append(video);
      demo = { panel, media, video, requested: false };
      observer?.observe(media);
      video.addEventListener('error', () => {
        if (demo?.video !== video) return;
        pauseDemo(true);
        panel.querySelector('[data-demo-message]').textContent = site.ui.unavailable;
      });
    }
    const current = demo;
    panel.querySelector('[data-demo-message]').textContent = '';
    current.requested = true;
    controls(panel, true, false);
    try {
      await current.video.play();
      if (demo === current && current.requested) {
        current.media.removeAttribute('data-paused');
        current.media.setAttribute('data-playing', '');
      }
    } catch {
      if (demo !== current || !current.requested) return;
      pauseDemo(true);
      panel.querySelector('[data-demo-message]').textContent = site.ui.unavailable;
    }
  }

  reducedMotion.addEventListener('change', ({ matches }) => { if (matches) pauseDemo(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseDemo(false); });

  function showView(index, focus = false) {
    if (index !== activeView) pauseDemo(true);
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
    pauseDemo(true);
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
    if (button.hasAttribute('data-demo-toggle')) {
      void toggleDemo(button.closest('[data-panel]'));
    } else if (button.hasAttribute('data-demo-still')) {
      pauseDemo(true);
    } else if (button.hasAttribute('data-view')) {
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
