import '../js/icons.js';
import { COPY } from './copy.mjs';
import { header, footer, escapeHtml, AGENT, OPS, DOCS } from './layout.mjs';
import { demoAssets, DEMOS } from './demos.mjs';
import { META, version, pluginsCount, releaseLink, releaseDate } from './site-meta.mjs';
import { HOME_UI } from './home-ui.mjs';

const SVG = globalThis.NekoIcons;
const WINDOWS_COMMAND = `$base = 'https://github.com/Browallia/neko-agent/releases/latest/download'
Invoke-WebRequest -UseBasicParsing "$base/install.ps1" -OutFile install.ps1
Invoke-WebRequest -UseBasicParsing "$base/SHA256SUMS.txt" -OutFile SHA256SUMS.txt
$hash = (Get-FileHash .\\install.ps1 -Algorithm SHA256).Hash
if ((Get-Content .\\SHA256SUMS.txt) -notcontains "$hash  install.ps1") { throw 'Invalid installer checksum' }
$root = Join-Path $env:LOCALAPPDATA 'neko-agent'
.\\install.ps1 -InstallDir $root
if ($LASTEXITCODE) { throw 'Installation failed' }
$env:PERSONAL_AGENT_HOME = Join-Path $root 'data'
& "$root\\current\\start.ps1"`;

const SOURCE_COMMAND = `git clone https://github.com/Browallia/neko-agent.git
cd neko-agent
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
./start.sh`;

const INSTALL_LINKS = [
  `href="${AGENT}/releases/latest/download/install.sh"`,
  releaseLink,
  `href="${AGENT}/releases/latest/download/SHA256SUMS.txt"`,
  `href="${OPS}"`,
];
const WINDOWS_INSTALL_LINKS = [
  `href="${AGENT}/blob/main/scripts/install.ps1"`,
  releaseLink,
  `href="${AGENT}/releases/latest/download/SHA256SUMS.txt"`,
  `href="${OPS}"`,
];

const FAQ_LINKS = {
  zh: [`${DOCS.zh}#核心特性`, `${DOCS.zh}#分层记忆与-living-wiki`, OPS, `${AGENT}/blob/main/docs/plugin-sdk.md`],
  en: [`${DOCS.en}#features`, `${DOCS.en}#layered-memory--living-wiki`, OPS, `${AGENT}/blob/main/docs/plugin-sdk.md`],
};

function renderDemo(lang, id, index) {
  const { poster, sources } = demoAssets(id, lang);
  const ui = HOME_UI[lang];
  const play = (cls, label) => `<button type="button" class="${cls}" data-demo-toggle aria-pressed="false">${SVG.play}<span>${label}</span></button>`;
  return `
  <div id="stage-panel-${index}" role="tabpanel" aria-labelledby="stage-tab-${index}" data-panel="${index}" ${index ? 'hidden' : ''}>
    <div class="shell-chrome">
      <span class="chrome-left"><span class="win-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="chrome-title">${ui.workbench}</span></span>
      <span class="chrome-addr mono"><span class="dot-ok"></span>127.0.0.1:8000</span>
      <div class="chrome-mode">
        <button type="button" data-demo-still aria-pressed="true">${ui.still}</button>
        ${play('', ui.demo)}
      </div>
    </div>
    <div class="stage-media" data-demo-media>
      <img src="${poster}" alt="${ui.scenes[index]}" width="1280" height="720" ${index ? 'loading="lazy"' : 'fetchpriority="high"'}>
      <template data-demo-video><video muted loop playsinline preload="none" aria-label="${ui.scenes[index]}">
        ${sources.map(({ src, type }) => `<source src="${src}" type="${escapeHtml(type)}">`).join('')}
      </video></template>
    </div>
    <div class="shell-status">
      <span>${ui.captions[index]}</span>
      ${play('demo-play', ui.play)}
      <span class="visually-hidden" role="status" data-demo-message></span>
    </div>
  </div>`;
}

function phoneImage(lang) {
  return `<img class="phone-shot" src="assets/shot-mobile-${lang}.webp" width="780" height="1560" loading="lazy" alt="${HOME_UI[lang].phone}">`;
}

export function home(lang) {
  const c = COPY[lang];
  const x = HOME_UI[lang];
  const b = c.bento;

  return `
  ${header(lang)}
  <main id="top">

    <!-- Product showcase -->
    <section class="hero hero-wrap">
      <div class="wrap hero-inner">
        <div class="hero-head">
          <div class="hero-badge-row">
            <div class="hero-badge">
              <span class="dot-accent"></span>
              <a ${releaseLink}>${version}</a>
              <span class="release-date">${x.released.replace('{date}', releaseDate(lang))}</span>
              <span class="sep" aria-hidden="true">·</span>
              <span class="hero-open">${c.hero.badgeOpen}</span>
              <span class="sep hero-open" aria-hidden="true">·</span>
              <span>${c.hero.badgeLocal}</span>
            </div>
            <div class="hero-metrics">
              <a data-neko-stars-group href="${AGENT}/stargazers" ${META.stars > 0 ? '' : 'hidden'}>${SVG.star} ${x.stars} <strong class="mono" data-neko-stars>${META.stars ?? ''}</strong></a>
              <a href="plugins/">${x.plugins.replace('{count}', pluginsCount)}</a>
              <a class="mobile-version" ${releaseLink}>${x.latest} ${version}</a>
            </div>
          </div>
          <h1>${c.hero.h1}</h1>
          <p class="hero-lead">${c.hero.lead}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#quick-start"><span>${c.hero.ctaPrimary}</span>${SVG.arrow}</a>
            <a class="btn btn-secondary" href="plugins/">${SVG.bazaarGrid}<span>${c.hero.ctaSecondary}</span><span class="count-chip">${pluginsCount}</span></a>
          </div>
          <p class="hero-meta">${c.hero.metaPrefix}<strong>${c.hero.metaStrong}</strong>${c.hero.metaSuffix}</p>
        </div>

        <!-- Floating Segmented Switcher -->
        <div class="stage-tabs-wrap">
          <div class="stage-tabs" role="tablist" aria-label="${x.views}">
            ${c.hero.stageTabs.map((t, i) => `<button type="button" id="stage-tab-${i}" role="tab" aria-controls="stage-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-view="${i}" class="stage-tab ${i === 0 ? 'on' : ''}">${t}</button>`).join('')}
          </div>
        </div>

        <!-- Precision Desktop Showcase Shell -->
        <div class="shell-frame">
          ${DEMOS.map((id, index) => renderDemo(lang, id, index)).join('')}
          <div id="stage-panel-3" role="tabpanel" aria-labelledby="stage-tab-3" data-panel="3" hidden>
            <div class="shell-chrome"><span class="chrome-title">${x.phone}</span></div>
            <div class="phone-panel">
              <div class="alt-term">
                <strong>${x.running.replace('{version}', version)}</strong>
                <span>${x.phonePair}</span>
                <span>${x.phonePrivacy}</span>
              </div>
              ${phoneImage(lang)}
            </div>
          </div>
        </div>
        <figure class="mobile-product">
          <figcaption>${x.phone}</figcaption>
          ${phoneImage(lang)}
        </figure>

        <!-- Model & Tool Compatibility Strip -->
        <div class="compat-strip">
          <div class="compat-list">
            <span>${c.hero.compatLabel}</span>
            <span class="compat-sep">|</span>
            ${c.hero.compatModels.map((m) => `<span class="compat-chip">${m}</span>`).join('<span class="compat-sep">·</span>')}
          </div>
          <span>${c.hero.compatNote}</span>
        </div>
      </div>
    </section>

    <!-- Section 2: 3x2 Precision Bento Feature Grid -->
    <section id="features" class="section">
      <div class="wrap">
        <div class="sec-head">
          <div class="sec-eyebrow">${b.eyebrow}</div>
          <h2>${b.h2}</h2>
          <p>${b.sub}</p>
        </div>

        <div class="bento-grid">
          <!-- Card 1 -->
          <article class="bento-card">
            <div class="bento-stage">
              <div class="mini-ui">
                <div class="mini-ui-bar">
                  <span>${b.c1.barL}</span>
                  <span class="mono" style="color:var(--accent);font-weight:600;">${b.c1.barR}</span>
                </div>
                <div class="mini-ui-body">
                  ${b.c1.rows.map((r) => `
                  <div class="mini-row">
                    <span class="mini-row-l"><span class="${r.cls}">${r.tag}</span><span>${r.name}</span></span>
                    <span class="mini-row-r mono">${r.time}</span>
                  </div>`).join('')}
                </div>
              </div>
            </div>
            <div class="bento-copy">
              <h3>${b.c1.title}</h3>
              <p>${b.c1.desc}</p>
            </div>
          </article>

          <!-- Card 2 -->
          <article class="bento-card">
            <div class="bento-stage">
              <div class="mini-ui">
                <div class="mini-ui-bar">
                  <span>${b.c2.barL}</span>
                  <span class="mono">${b.c2.barR}</span>
                </div>
                <div class="mini-ui-body">
                  <div class="pipe-chain">
                    ${b.c2.nodes.map((n, i) => `${i > 0 ? '<span class="pipe-arrow">→</span>' : ''}<div class="pipe-node ${n.active ? 'active' : ''}"><strong>${n.t}</strong><span>${n.s}</span></div>`).join('')}
                  </div>
                  <div class="steer-pill-row">
                    <span class="steer-pill">${b.c2.steers[0]}</span>
                    <span class="steer-pill on">${b.c2.steers[1]}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="bento-copy">
              <h3>${b.c2.title}</h3>
              <p>${b.c2.desc}</p>
            </div>
          </article>

          <!-- Card 3 -->
          <article class="bento-card">
            <div class="bento-stage">
              <div class="mini-ui">
                <div class="mini-ui-bar">
                  <span>${b.c3.barL}</span>
                  <span class="tag-warn">${b.c3.barR}</span>
                </div>
                <div class="mini-ui-body">
                  <div style="font-size:11.5px;color:var(--ink-body);line-height:1.45;">${b.c3.msg}</div>
                  <div style="display:flex;gap:6px;padding-top:2px;flex-wrap:wrap;">
                    <span class="mini-btn solid" style="display:inline-flex;align-items:center;">${b.c3.btns[0]}</span>
                    <span class="mini-btn" style="display:inline-flex;align-items:center;">${b.c3.btns[1]}</span>
                    <span class="mini-btn" style="display:inline-flex;align-items:center;">${b.c3.btns[2]}</span>
                  </div>
                  <div style="font-size:10.5px;color:var(--ink-3);">${b.c3.src}</div>
                </div>
              </div>
            </div>
            <div class="bento-copy">
              <h3>${b.c3.title}</h3>
              <p>${b.c3.desc}</p>
            </div>
          </article>

          <!-- Card 4 -->
          <article class="bento-card">
            <div class="bento-stage">
              <div class="mini-ui">
                <div class="mini-ui-bar">
                  <span>${b.c4.barL}</span>
                  <span class="mono">${b.c4.barR}</span>
                </div>
                <div class="mini-ui-body">
                  <div class="wiki-mini-grid">
                    <div class="wiki-note-box">
                      <strong>${b.c4.noteTitle}</strong>
                      <span>${b.c4.noteDesc}</span>
                    </div>
                    <div class="wiki-graph-box" aria-hidden="true">
                      <svg viewBox="0 0 118 76" width="114" height="72" fill="none">
                        <line x1="26" y1="22" x2="62" y2="38" stroke="var(--line-strong)" stroke-width="1.3"/>
                        <line x1="62" y1="38" x2="96" y2="20" stroke="var(--line-strong)" stroke-width="1.3"/>
                        <line x1="62" y1="38" x2="92" y2="58" stroke="var(--accent)" stroke-width="1.4"/>
                        <line x1="26" y1="22" x2="32" y2="58" stroke="var(--line-strong)" stroke-width="1.3"/>
                        <circle cx="26" cy="22" r="5" fill="var(--bg-surface)" stroke="var(--ink-3)" stroke-width="1.5"/>
                        <circle cx="62" cy="38" r="6.5" fill="var(--accent)"/>
                        <circle cx="96" cy="20" r="4.5" fill="var(--bg-surface)" stroke="var(--ink-3)" stroke-width="1.5"/>
                        <circle cx="92" cy="58" r="5" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="1.5"/>
                        <circle cx="32" cy="58" r="4" fill="var(--bg-surface)" stroke="var(--ink-3)" stroke-width="1.5"/>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bento-copy">
              <h3>${b.c4.title}</h3>
              <p>${b.c4.desc}</p>
            </div>
          </article>

          <!-- Card 5 -->
          <article class="bento-card">
            <div class="bento-stage">
              <div class="mini-ui">
                <div class="mini-ui-bar">
                  <span>${b.c5.barL}</span>
                  <span class="mono">${b.c5.barR}</span>
                </div>
                <div class="mini-ui-body">
                  ${b.c5.rows.map((r) => `
                  <div class="mini-row">
                    <span class="mini-row-l">${r.l}</span>
                    <span class="mini-row-r mono" style="color:${r.ok ? 'var(--ok)' : 'var(--ink)'};font-weight:600;">${r.r}</span>
                  </div>`).join('')}
                </div>
              </div>
            </div>
            <div class="bento-copy">
              <h3>${b.c5.title}</h3>
              <p>${b.c5.desc}</p>
            </div>
          </article>

          <!-- Card 6 -->
          <article class="bento-card">
            <div class="bento-stage">
              <div class="mini-phone">
                <div class="mini-phone-notch mono">
                  <span>09:45</span>
                  <span>${b.c6.notchR}</span>
                </div>
                <div class="mini-phone-body">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:11.5px;color:var(--ink);">${b.c6.app}</strong>
                    <span class="tag-warn">${b.c6.tag}</span>
                  </div>
                  <div style="padding:7px 8px;border-radius:7px;background:var(--bg-base);border:1px solid var(--line-soft);font-size:10.5px;color:var(--ink-body);line-height:1.4;">${b.c6.msg}</div>
                  <div style="display:flex;gap:6px;">
                    <span class="mini-btn solid" style="flex:1;justify-content:center;display:inline-flex;align-items:center;height:24px;font-size:10.5px;">${b.c6.btns[0]}</span>
                    <span class="mini-btn" style="flex:1;justify-content:center;display:inline-flex;align-items:center;height:24px;font-size:10.5px;">${b.c6.btns[1]}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="bento-copy">
              <h3>${b.c6.title}</h3>
              <p>${b.c6.desc}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Section 3: Local-First Storage & Access Boundaries -->
    <section id="local" class="section section-band">
      <div class="wrap">
        <div class="sec-head">
          <div class="sec-eyebrow">${c.local.eyebrow}</div>
          <h2>${c.local.h2}</h2>
          <p>${c.local.sub}</p>
        </div>

        <div class="local-grid">
          <div class="tree-card">
            <div class="tree-head">
              <strong class="mono">${c.local.treeTitle}</strong>
              <span>${c.local.treeBadge}</span>
            </div>
            <div class="tree-body">
              ${c.local.treeLines.map((l) => `
              <div class="tree-line">
                <span class="tree-path mono">${l.dir}<span class="dim">${l.file}</span></span>
                <span class="tree-desc">${l.desc}</span>
              </div>`).join('')}
            </div>
            <div class="tree-foot">
              <span>${c.local.treeFootL}</span>
              <span class="mono" style="color:var(--ok);font-weight:600;">${c.local.treeFootR}</span>
            </div>
          </div>

          <div class="boundary-card">
            ${c.local.bounds.map((bd) => `
            <div class="boundary-row">
              <span class="b-tag${bd.cls ? ` ${bd.cls}` : ''}">${bd.tag}</span>
              <div>
                <h3>${bd.title}</h3>
                <p>${bd.desc}</p>
              </div>
            </div>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Section 4: Plugin Bazaar Spotlight -->
    <section id="bazaar" class="section">
      <div class="wrap">
        <div class="bazaar-panel">
          <div class="bazaar-copy">
            <div class="sec-eyebrow">${c.bazaar.eyebrow}</div>
            <h2>${c.bazaar.h2}</h2>
            <p>${c.bazaar.desc}</p>
            <p class="catalog-total">${x.plugins.replace('{count}', pluginsCount)}</p>
            <a class="btn btn-primary" href="plugins/"><span>${c.bazaar.cta}</span>${SVG.arrow}</a>
          </div>
          <div class="bazaar-tiles">
            ${c.bazaar.tiles.map((t) => `
            <div class="p-tile">
              <div class="p-tile-top">
                <span class="p-icon">${SVG[t.icon]}</span>
                <span class="p-perm">${t.perm}</span>
              </div>
              <h4>${t.title}</h4>
              <p>${t.desc}</p>
            </div>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Section 5: Quick Start & FAQ -->
    <section id="quick-start" class="section section-band">
      <div class="wrap">
        <div class="sec-head">
          <div class="sec-eyebrow">${c.install.eyebrow}</div>
          <h2>${c.install.h2}</h2>
          <p>${c.install.sub}</p>
        </div>

        <div class="install-card">
          <div class="install-top">
            <div class="install-tabs" role="tablist" aria-label="${c.nav.cta}">
              ${c.install.tabs.map((t, i) => `<button type="button" id="install-tab-${i}" role="tab" aria-controls="install-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-install="${i}" class="itab ${i === 0 ? 'active' : ''}">${t}</button>`).join('')}
            </div>
            <a class="install-plat" ${releaseLink}>${x.latest} ${version} · ${releaseDate(lang)}</a>
          </div>

          ${[c.install.cmd, WINDOWS_COMMAND, SOURCE_COMMAND, x.prompt].map((text, i) => `
          <div role="tabpanel" id="install-panel-${i}" aria-labelledby="install-tab-${i}" ${i === 0 ? '' : 'hidden'}>
            ${i > 0 ? `<p class="install-help">${x.help[i - 1]}</p>` : ''}
            <div class="cmd-row">
              <pre class="cmd-code mono">${i === 0 ? '<span class="cmd-prompt" aria-hidden="true">$</span>' : ''}<code>${escapeHtml(text)}</code></pre>
              <button type="button" class="copy-btn" data-copy-code>${SVG.copy}<span>${c.install.copyBtn}</span></button>
            </div>
            <div class="install-foot">
              ${i === 0 ? `<div class="steps-row">${c.install.steps.map((step) => `<span class="step-item"><span class="step-num mono">${step.n}</span>${step.text}</span>`).join('')}</div>` : '<div></div>'}
              <div class="audit-links">${c.install.links.map((label, n) => `<a ${(i === 1 ? WINDOWS_INSTALL_LINKS : INSTALL_LINKS)[n]}>${i === 1 && n === 0 ? label.replace('install.sh', 'install.ps1') : label}</a>`).join('')}</div>
            </div>
          </div>`).join('')}
        </div>

        <div class="faq-grid">
          ${c.faq.items.map((item, i) => `
          <details class="faq-item" data-faq="${i}">
            <summary><span>${item.q}</span>${SVG.chevronDown}</summary>
            <p>${x.faq[i]} <a href="${FAQ_LINKS[lang][i]}">${c.nav.docs} ↗</a></p>
          </details>`).join('')}
        </div>
      </div>
    </section>

    <!-- Section 6: Authoritative Closing CTA -->
    <section class="closing">
      <div class="wrap">
        <h2>${c.closing.h2}</h2>
        <p>${c.closing.sub}</p>
        <div class="closing-actions">
          <a class="btn btn-primary" href="#quick-start">${c.closing.ctaPrimary}</a>
          <a class="btn btn-secondary" href="plugins/">${c.closing.ctaSecondary}</a>
          <a class="btn btn-secondary" href="${AGENT}">${c.closing.ctaTertiary}</a>
        </div>
      </div>
    </section>

  </main>
  ${footer(lang)}
`;
}
