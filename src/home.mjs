import '../js/icons.js';
import { COPY } from './copy.mjs';
import { header, footer, escapeHtml, AGENT, OPS, DOCS } from './layout.mjs';
import { HOME_UI } from './home-ui.mjs';

const SVG = globalThis.NekoIcons;
const SOURCE_COMMAND = `git clone https://github.com/Browallia/neko-agent.git
cd neko-agent
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
./start.sh`;

const INSTALL_LINKS = [
  `${AGENT}/releases/latest/download/install.sh`,
  `${AGENT}/releases`,
  `${AGENT}/releases/latest/download/SHA256SUMS.txt`,
  OPS,
];

const FAQ_LINKS = {
  zh: [`${DOCS.zh}#核心特性`, `${DOCS.zh}#分层记忆与-living-wiki`, OPS, `${AGENT}/blob/main/docs/plugin-sdk.md`],
  en: [`${DOCS.en}#features`, `${DOCS.en}#layered-memory--living-wiki`, OPS, `${AGENT}/blob/main/docs/plugin-sdk.md`],
};

function renderSidebar(s, activeIdx) {
  return `
  <aside class="ws-side" aria-hidden="true">
    <div class="ws-side-head">
      <div class="ws-brand">
        <span class="brand-mark brand-mark-sm">${SVG.nekoMarkSm}</span>
        <span>Neko</span>
      </div>
      <span class="ws-tag">${s.tag}</span>
    </div>
    <div class="ws-search">
      <span class="ws-search-l">${SVG.search}<span>${s.search}</span></span>
      <span class="ws-kbd mono">⌘K</span>
    </div>
    <div class="ws-nav">
      <div class="ws-item ${activeIdx === 0 ? 'on' : ''}">
        <span class="ws-item-l">${SVG.chat}<span>${s.navMain}</span></span>
      </div>
      <div class="ws-item ${activeIdx === 2 ? 'on' : ''}">
        <span class="ws-item-l">${SVG.book}<span>${s.navWiki}</span></span>
        <span class="ws-cnt mono">42</span>
      </div>
      <div class="ws-item">
        <span class="ws-item-l">${SVG.bazaarGrid}<span>${s.navPlugins}</span></span>
        <span class="ws-ok-text">${s.pluginsState}</span>
      </div>
    </div>
    <div>
      <div class="ws-sec-label">${s.spacesTitle}</div>
      <div class="ws-nav">
        ${s.spaces.map((sp) => `<div class="ws-item"><span class="ws-item-l"><i class="sp-dot ${sp.cls}"></i><span>${sp.name}</span></span><span class="ws-cnt mono">${sp.count}</span></div>`).join('')}
      </div>
    </div>
    <div>
      <div class="ws-sec-label">${s.bgTitle}</div>
      <div class="ws-nav">
        <div class="ws-item ${activeIdx === 1 ? 'on' : ''}"><span class="ws-item-l"><span>${s.bgTasks}</span></span><span class="ws-pill-blue mono">${s.bgTasksCount}</span></div>
        <div class="ws-item"><span class="ws-item-l"><span>${s.bgPrefs}</span></span><span class="ws-cnt mono">${s.bgPrefsCount}</span></div>
        <div class="ws-item ${activeIdx === 3 ? 'on' : ''}"><span class="ws-item-l"><span>${s.bgSched}</span></span></div>
      </div>
    </div>
    <div class="ws-side-foot">
      <span>${s.footLeft}</span>
      <span class="mono">${s.footRight}</span>
    </div>
  </aside>`;
}

function renderPanel0(sh) {
  const v = sh.view0;
  return `
  <div class="ws-grid" id="stage-panel-0" role="tabpanel" aria-labelledby="stage-tab-0" data-panel="0">
    ${renderSidebar(sh.sidebar, 0)}
    <div class="ws-main">
      <div class="ws-top">
        <div class="ws-top-l">
          <span class="ws-top-title">${v.title}</span>
          <span class="chip"><span class="dot-live"></span>${v.modelChip}</span>
        </div>
        <div class="ws-top-r">
          <span class="chip chip-warn">${v.pendingChip}</span>
          <span class="chip chip-run">${v.runningChip}</span>
        </div>
      </div>
      <div class="ws-stream">
        <div class="brief-card">
          <div class="brief-head">
            <strong>${v.briefTitle}</strong>
            <span class="mono">${v.briefTime}</span>
          </div>
          <div class="brief-cols">
            ${v.briefCols.map((col) => `
            <div class="brief-col">
              <span class="brief-k">${col.k}</span>
              <div class="brief-v"><strong class="mono">${col.v}</strong><em${col.cls ? ` class="${col.cls}"` : ''}>${col.sub}</em></div>
            </div>`).join('')}
          </div>
        </div>
        <div class="msg-user">${v.userMsg}</div>
        <div class="msg-neko">
          <div class="msg-head">
            <span class="brand-mark brand-mark-sm">${SVG.nekoMarkSm}</span>
            <strong>Neko</strong>
            <span class="mono">09:42</span>
          </div>
          <p class="msg-p">${v.replyIntro}</p>
          <ul class="msg-list">
            ${v.replyBullets.map((b) => `<li>${b}</li>`).join('')}
          </ul>
          <div class="cite-pill">${SVG.book}<span>${v.citeText}</span></div>
        </div>
      </div>
      <div class="ws-composer">
        <span class="ws-composer-ph">${v.composer}</span>
        <div class="ws-composer-r">
          <span class="ws-kbd mono">Enter</span>
          <span class="ws-send" aria-hidden="true">↑</span>
        </div>
      </div>
    </div>
    <aside class="ws-drawer">
      <div class="ws-drawer-head">
        <strong>${v.drawerTitle}</strong>
        <span class="ws-pill-blue mono">${v.drawerCount}</span>
      </div>
      ${v.workers.map((w) => `
      <div class="worker-pane"${w.compact ? ' style="padding-block:10px;"' : ''}>
        <div class="worker-top">
          <span class="worker-badge ${w.bcls}">${w.badge}</span>
          <span class="worker-time mono">${w.time}</span>
        </div>
        <div class="worker-title"${w.compact ? ' style="font-size:12.5px;"' : ''}>${w.title}</div>
        ${w.compact ? '' : `<div class="worker-bar"><i style="width:${w.pct}%;${w.fade ? 'opacity:0.45;' : ''}"></i></div><div class="worker-log">${w.log}</div>`}
      </div>`).join('')}
      <div class="worker-steer">
        <div class="steer-head">
          <span>${v.conflictHead}</span>
          <span class="tag-warn">${v.conflictTag}</span>
        </div>
        <p class="steer-note">${v.conflictNote}</p>
        <div class="steer-btns">
          <span class="mini-btn solid">${v.conflictBtns[0]}</span>
          <span class="mini-btn">${v.conflictBtns[1]}</span>
        </div>
      </div>
    </aside>
  </div>`;
}

function renderPanel1(sh) {
  const v = sh.view1;
  return `
  <div class="ws-alt-grid" id="stage-panel-1" role="tabpanel" aria-labelledby="stage-tab-1" data-panel="1" hidden>
    ${renderSidebar(sh.sidebar, 1)}
    <div class="ws-main">
      <div class="ws-top">
        <div class="ws-top-l"><span class="ws-top-title">${v.title}</span></div>
        <div class="ws-top-r"><span class="mono" style="font-size:11.5px;color:var(--ink-3);">${v.meta}</span></div>
      </div>
      <div class="ws-alt-body">
        ${v.stages.map((st, idx) => `
        <div class="alt-pipe-stage">
          <div class="alt-pipe-step mono">${st.step}</div>
          <div class="alt-pipe-row ${st.single ? 'single' : ''}">
            ${st.cards.map((card) => `
            <div class="alt-card">
              <div class="alt-card-top">
                <strong>${card.title}</strong>
                <span class="worker-badge ${card.scls}">${card.state}</span>
              </div>
              <div class="alt-card-meta mono">
                <span>${card.engine}</span>
                <span>${card.time}</span>
              </div>
              <div class="alt-card-note">${card.note}</div>
            </div>`).join('')}
          </div>
        </div>
        ${idx === 0 ? '<div class="alt-connector" aria-hidden="true">↓</div>' : ''}`).join('')}
        <div class="alt-steer-bar">
          <div class="alt-steer-head">
            <strong>${v.steerHead}</strong>
            <div class="steer-pill-row">
              <span class="steer-pill">${v.steerModes[0]}</span>
              <span class="steer-pill on">${v.steerModes[1]}</span>
            </div>
          </div>
          <div class="alt-steer-input">${v.steerText}</div>
        </div>
      </div>
    </div>
  </div>`;
}

function renderPanel2(sh) {
  const v = sh.view2;
  return `
  <div class="ws-alt-grid" id="stage-panel-2" role="tabpanel" aria-labelledby="stage-tab-2" data-panel="2" hidden>
    ${renderSidebar(sh.sidebar, 2)}
    <div class="ws-main">
      <div class="ws-top">
        <div class="ws-top-l"><span class="ws-top-title mono" style="font-size:12px;">${v.title}</span></div>
        <div class="ws-top-r"><span class="mono" style="font-size:11.5px;color:var(--ink-3);">${v.meta}</span></div>
      </div>
      <div class="ws-alt-body">
        <div class="alt-wiki-split">
          <div class="alt-wiki-doc">
            <h4>${v.docTitle}</h4>
            <p>${v.docDesc}</p>
            ${v.docRules.map((r, i) => `<div class="alt-wiki-rule"><span class="mono">0${i + 1}</span><span>${r}</span></div>`).join('')}
          </div>
          <div class="alt-wiki-col">
            <div class="alt-graph-card">
              <strong style="font-size:12px;color:var(--ink);">${v.graphTitle}</strong>
              <svg viewBox="0 0 220 88" width="100%" height="84" fill="none" aria-hidden="true">
                <line x1="110" y1="44" x2="36" y2="20" stroke="var(--line-strong)" stroke-width="1.3"/>
                <line x1="110" y1="44" x2="184" y2="22" stroke="var(--line-strong)" stroke-width="1.3"/>
                <line x1="110" y1="44" x2="176" y2="72" stroke="var(--accent)" stroke-width="1.5"/>
                <line x1="110" y1="44" x2="46" y2="70" stroke="var(--line-strong)" stroke-width="1.3"/>
                <circle cx="110" cy="44" r="6.5" fill="var(--accent)"/>
                <circle cx="36" cy="20" r="4.5" fill="var(--bg-surface)" stroke="var(--ink-3)" stroke-width="1.5"/>
                <circle cx="184" cy="22" r="4.5" fill="var(--bg-surface)" stroke="var(--ink-3)" stroke-width="1.5"/>
                <circle cx="176" cy="72" r="5" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="1.5"/>
                <circle cx="46" cy="70" r="4" fill="var(--bg-surface)" stroke="var(--ink-3)" stroke-width="1.5"/>
              </svg>
              <div class="alt-graph-tags">
                ${v.graphNodes.map((n, i) => `<span class="alt-gnode ${i === 0 ? 'on' : ''}">${n}</span>`).join('')}
              </div>
            </div>
            <div class="worker-steer">
              <div class="steer-head">
                <span>${v.reviewTitle}</span>
                <span class="tag-warn">${v.reviewTag}</span>
              </div>
              <p class="steer-note">${v.reviewText}</p>
              <div class="steer-btns">
                <span class="mini-btn solid">${v.reviewBtns[0]}</span>
                <span class="mini-btn">${v.reviewBtns[1]}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function renderPanel3(sh) {
  const v = sh.view3;
  return `
  <div class="ws-alt-grid" id="stage-panel-3" role="tabpanel" aria-labelledby="stage-tab-3" data-panel="3" hidden>
    ${renderSidebar(sh.sidebar, 3)}
    <div class="ws-main">
      <div class="ws-top">
        <div class="ws-top-l"><span class="ws-top-title">${v.title}</span></div>
        <div class="ws-top-r"><span class="worker-badge wb-ok">${v.meta}</span></div>
      </div>
      <div class="ws-alt-body">
        <div class="alt-sec-split">
          <div class="alt-term mono">
            ${v.termLines.map((l) => `<div${l.cls ? ` class="${l.cls}"` : ''}>${escapeHtml(l.txt)}</div>`).join('')}
          </div>
          <div class="mini-phone" style="width:100%;max-width:290px;">
            <div class="mini-phone-notch mono">
              <span>09:45</span>
              <span>${v.phoneStatus}</span>
            </div>
            <div class="mini-phone-body">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:12px;color:var(--ink);">${v.phoneTitle}</strong>
                <span class="tag-warn">${v.phoneTag}</span>
              </div>
              <div style="padding:8px 9px;border-radius:7px;background:var(--bg-base);border:1px solid var(--line-soft);font-size:11.5px;color:var(--ink-body);line-height:1.45;">
                ${v.phoneMsg}
              </div>
              <div style="display:flex;gap:6px;">
                <span class="mini-btn solid" style="flex:1;justify-content:center;display:inline-flex;align-items:center;height:26px;">${v.phoneBtns[0]}</span>
                <span class="mini-btn" style="flex:1;justify-content:center;display:inline-flex;align-items:center;height:26px;">${v.phoneBtns[1]}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

export function home(lang) {
  const c = COPY[lang];
  const x = HOME_UI[lang];
  const sh = c.shell;
  const b = c.bento;

  return `
  ${header(lang)}
  <main id="top">

    <!-- Hero + High-Craft 3-Pane Product Showcase Shell -->
    <section class="hero hero-wrap">
      <div class="wrap hero-inner">
        <div class="hero-head">
          <div class="hero-badge">
            <span class="dot-accent"></span>
            <span class="mono">${c.hero.ver}</span>
            <span class="sep">·</span>
            <span>${c.hero.badgeOpen}</span>
            <span class="sep">·</span>
            <span>${c.hero.badgeLocal}</span>
          </div>
          <h1>${c.hero.h1}</h1>
          <p class="hero-lead">${c.hero.lead}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#quick-start"><span>${c.hero.ctaPrimary}</span>${SVG.arrow}</a>
            <a class="btn btn-secondary" href="plugins/">${SVG.bazaarGrid}<span>${c.hero.ctaSecondary}</span></a>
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
          <div class="shell-chrome">
            <div class="chrome-left">
              <span class="win-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="chrome-title">${sh.chromeTitle}</span>
            </div>
            <div class="chrome-addr mono">
              <span class="dot-ok"></span>
              <span>${sh.addr}</span>
            </div>
            <div class="chrome-right">
              <span class="chrome-live"><span class="dot-live"></span>${sh.chromeLive}</span>
            </div>
          </div>

          ${renderPanel0(sh)}
          ${renderPanel1(sh)}
          ${renderPanel2(sh)}
          ${renderPanel3(sh)}

          <!-- Shell Bottom Status Bar -->
          <div class="shell-status mono">
            <div class="shell-status-l">
              <span>${sh.statusLeft[0]}</span>
              <span>·</span>
              <span>${sh.statusLeft[1]}</span>
            </div>
            <div class="shell-status-r">
              ${sh.statusRight.map((q) => `<span class="quota-item">${q.k} <strong>${q.v}</strong></span>`).join('')}
            </div>
          </div>
        </div>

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
            <span class="install-plat mono">${c.install.platform}</span>
          </div>

          ${[c.install.cmd, SOURCE_COMMAND, x.prompt].map((text, i) => `
          <div role="tabpanel" id="install-panel-${i}" aria-labelledby="install-tab-${i}" ${i === 0 ? '' : 'hidden'}>
            ${i > 0 ? `<p class="install-help">${x.help[i - 1]}</p>` : ''}
            <div class="cmd-row">
              <pre class="cmd-code mono">${i === 0 ? '<span class="cmd-prompt" aria-hidden="true">$</span>' : ''}<code>${escapeHtml(text)}</code></pre>
              <button type="button" class="copy-btn" data-copy-code>${SVG.copy}<span>${c.install.copyBtn}</span></button>
            </div>
            <div class="install-foot">
              ${i === 0 ? `<div class="steps-row">${c.install.steps.map((step) => `<span class="step-item"><span class="step-num mono">${step.n}</span>${step.text}</span>`).join('')}</div>` : '<div></div>'}
              <div class="audit-links">${c.install.links.map((label, n) => `<a href="${INSTALL_LINKS[n]}">${label}</a>`).join('')}</div>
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
