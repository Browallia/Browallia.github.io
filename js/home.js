(() => {
  'use strict';
  const site = globalThis.NekoSite;
  const { root } = site;
  const queries = (selector) => [...root.querySelectorAll(selector)];
  const demos = JSON.parse(document.querySelector('#home-demos').textContent);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const visibleThreshold = 0.1;
  const playback = [null, null, null];
  let players = [];
  let activeView = 0;
  let activeInstall = 0;
  let openFaqs = [];

  function updateControl(player, playing) {
    const { button } = player;
    button.querySelector('[data-demo-label]').textContent = playing ? site.ui.pause : site.ui.play;
    button.querySelector('[data-demo-icon]').textContent = playing ? 'Ⅱ' : '▶';
    button.classList.toggle('playing', playing);
  }

  function syncPlayer(player, userGesture = false) {
    const { video, index } = player;
    const shouldPlay = (playback[index] ?? !motion.matches) && (player.visible || userGesture) && !document.hidden;
    if (shouldPlay === player.playing) return;
    player.playing = shouldPlay;
    updateControl(player, shouldPlay);
    if (!shouldPlay) {
      player.pending = null;
      video.pause();
      return;
    }
    if (!video.firstElementChild) {
      const { sources } = demos[site.lang][index === 0 ? activeView : index];
      const candidates = sources.filter(({ type }) => video.canPlayType(type));
      if (!candidates.length) {
        failPlayback(player);
        return;
      }
      for (const [i, { src, type }] of candidates.entries()) {
        const source = document.createElement('source');
        source.src = src;
        source.type = type;
        // A failed earlier candidate still has a fallback.
        if (i === candidates.length - 1) source.addEventListener('error', () => {
          if (source.parentNode === video) failPlayback(player);
        });
        video.append(source);
      }
      video.load();
    }
    const pending = video.play();
    player.pending = pending;
    pending.catch((error) => {
      if (error.name !== 'AbortError' && player.pending === pending) failPlayback(player);
    });
  }

  function failPlayback(player) {
    if (!player.video.isConnected || !player.playing) return;
    playback[player.index] = false;
    resetVideo(player);
  }

  function resetVideo(player) {
    player.playing = false;
    player.pending = null;
    player.video.pause();
    player.video.classList.remove('has-frame');
    player.video.replaceChildren();
    player.video.load();
    updateControl(player, false);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const player = players.find(({ video }) => video === entry.target);
      if (!player) continue;
      player.visible = entry.isIntersecting && entry.intersectionRatio >= visibleThreshold;
      syncPlayer(player);
    }
  }, { threshold: visibleThreshold });

  function showView(index) {
    activeView = index;
    const tabs = queries('[data-view]');
    for (const [i, button] of tabs.entries()) {
      button.classList.toggle('on', i === index);
      button.setAttribute('aria-pressed', i === index);
    }
    const stage = players[0];
    resetVideo(stage);
    stage.video.poster = demos[site.lang][index].poster;
    stage.video.setAttribute('aria-label', tabs[index].textContent);
    syncPlayer(stage);
  }

  function initPlayers() {
    players = queries('[data-demo-player]').map((element, index) => {
      const video = element.querySelector('[data-demo]');
      const button = element.querySelector('[data-demo-toggle]');
      video.defaultMuted = true;
      video.muted = true;
      video.addEventListener('playing', () => video.classList.add('has-frame'));
      const player = { video, button, index, visible: false, playing: false, pending: null };
      video.addEventListener('error', () => {
        if (video.error) failPlayback(player);
      });
      return player;
    });
    if (activeView !== 0) showView(activeView);
    for (const { video } of players) observer.observe(video);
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
  root.addEventListener('languagewillchange', () => {
    openFaqs = queries('[data-faq][open]').map((el) => el.dataset.faq);
    observer.disconnect();
    for (const player of players) resetVideo(player);
  });
  root.addEventListener('languagechange', () => {
    initPlayers();
    showInstall(activeInstall);
    for (const el of queries('[data-faq]')) el.open = openFaqs.includes(el.dataset.faq);
  });
  root.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-view')) {
      const next = Number(button.dataset.view);
      if (next !== activeView) showView(next);
    } else if (button.hasAttribute('data-demo-toggle')) {
      const player = players.find((item) => item.button === button);
      playback[player.index] = !player.playing;
      syncPlayer(player, true);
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
  document.addEventListener('visibilitychange', () => players.forEach(syncPlayer));
  motion.addEventListener('change', () => {
    playback.fill(null);
    for (const player of players) {
      if (motion.matches) resetVideo(player);
      syncPlayer(player);
    }
  });
  initPlayers();
})();
