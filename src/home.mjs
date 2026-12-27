import '../js/icons.js';
import { ASSETS, COPY } from './copy.mjs';
import { header, footer, escapeHtml, AGENT, OPS, DOCS } from './layout.mjs';
import { HOME_UI } from './home-ui.mjs';
import { DEMOS, demoAssets } from './demos.mjs';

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

function demoControl(label, className) {
  return `<button type="button" class="${className}" data-demo-toggle><span class="dot-live"></span><span data-demo-label>${label}</span><span data-demo-icon aria-hidden="true">▶</span></button>`;
}

function demoVideo(lang, index, label, stage = false) {
  return `<div class="demo-frame">
    <video class="demo-video" data-demo${stage ? ' data-stage-video' : ''} muted loop playsinline webkit-playsinline preload="metadata" poster="${demoAssets(DEMOS[index], lang).poster}" aria-label="${escapeHtml(label)}"></video>
  </div>`;
}

export function home(lang) {
  const c = COPY[lang];
  const x = HOME_UI[lang];
  return `
  ${header(lang)}
  <main>

  <!-- Hero -->
  <section class="band-paper hero">
    <div class="wrap">
      <div class="hero-head">
        <div class="hero-eyebrow mono">${c.hero.eyebrow}</div>
        <h1>${c.hero.h1}</h1>
        <p class="hero-lead">${c.hero.lead}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#quick-start">${c.hero.ctaPrimary} ${SVG.arrow}</a>
          <a class="btn btn-secondary" href="plugins/">${c.hero.ctaSecondary}</a>
        </div>
        <div><span class="cat-note">${c.hero.catNote}</span></div>
      </div>

      <div class="stage-frame" data-demo-player>
        <div class="stage-bar">
          <div class="stage-left">
            <div class="dots"><i></i><i></i><i></i></div>
            <span class="stage-addr mono">127.0.0.1:8000</span>
          </div>
          <div class="stage-tabs" role="group" aria-label="${x.views}">
            ${c.hero.stageTabs.map((t, i) => `<button type="button" data-view="${i}" class="${i === 0 ? "on" : ""}" aria-pressed="${i === 0}">${t}</button>`).join("")}
          </div>
          ${demoControl(x.play, 'stage-ctrl')}
        </div>
        ${demoVideo(lang, 0, c.hero.stageTabs[0], true)}
      </div>
      <div class="compat-strip">
        <div class="compat-models">
          <span style="color:var(--ink-3);">${c.hero.compatLabel}</span>
          ${c.hero.compatModels.map((m) => `<strong class="mono">${m}</strong>`).join(`<span class="dot">·</span>`)}
        </div>
        <span>${c.hero.compatNote}</span>
      </div>
    </div>
  </section>

  <!-- 3-col Mental Model Strip -->
  <section class="band-warm">
    <div class="wrap mental-grid">
      ${c.mental.map((m) => `
      <div class="mental-item">
        <div class="mental-top">
          <span class="mental-num mono">${m.num}</span>
          <h3>${m.title}</h3>
        </div>
        <p>${m.desc}</p>
      </div>`).join("")}
    </div>
  </section>

  <!-- Memory & Preference Learning -->
  <section id="features" class="band-paper sec">
    <div class="wrap">
      <div class="sec-head">
        <div>
          <div class="eyebrow">${c.memory.eyebrow}</div>
          <h2>${c.memory.h2}</h2>
        </div>
        <div class="sec-sub">${c.memory.sub}</div>
      </div>

      <!-- Slice A -->
      <div class="slice-row">
        <div class="chat-slice">
          <div class="msg-user">${c.memory.sliceA.userMsg}</div>
          <div class="msg-neko">
            <img src="${ASSETS.avatar}" alt="Neko" />
            <div class="msg-neko-body">
              <div class="msg-neko-text">${c.memory.sliceA.replyText}</div>
              <div class="cite-row">
                <span class="cite-lbl">${c.memory.sliceA.citeLabel}</span>
                ${c.memory.sliceA.cites.map((x) => `<span class="cite-tag">${x}</span>`).join("")}
                <span class="cite-undo">${SVG.undo} ${c.memory.sliceA.citeAction}</span>
              </div>
              <div class="conflict-bar">
                <div>
                  <span class="conflict-title">${c.memory.sliceA.conflictTitle}</span>
                  <span class="conflict-desc">${c.memory.sliceA.conflictDesc}</span>
                </div>
                <div class="conflict-btns">
                  ${c.memory.sliceA.conflictBtns.map((b, i) => `<span class="cbtn ${i === 0 ? "act" : ""}">${b}</span>`).join("")}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="bullet-list">
          ${c.memory.sliceA.bullets.map((b, i) => `
          <div class="bullet-item ${i === 0 ? "teal" : ""}">
            <h4>${b.title}</h4>
            <p>${b.desc}</p>
          </div>`).join("")}
        </div>
      </div>

      <!-- Slice B -->
      <div class="slice-row rev">
        <div class="bullet-list">
          ${c.memory.sliceB.bullets.map((b, i) => `
          <div class="bullet-item ${i === 0 ? "teal" : ""}">
            <h4>${b.title}</h4>
            <p>${b.desc}</p>
          </div>`).join("")}
        </div>
        <div class="mini-win" data-demo-player>
          <div class="mini-win-bar">
            <div class="dots"><i></i><i></i><i></i></div>
            <span>${c.memory.sliceB.winTitle}</span>
            ${demoControl(x.play, 'demo-ctrl')}
          </div>
          ${demoVideo(lang, 1, c.hero.stageTabs[1])}
        </div>
      </div>
    </div>
  </section>

  <!-- Background Collaboration & Multi-device 1px Bento -->
  <section class="band-warm sec">
    <div class="wrap">
      <div class="bento">
        <div class="bento-top">
          <div class="bento-intro">
            <div>
              <div class="eyebrow">${c.bento.eyebrow}</div>
              <h2>${c.bento.h2}</h2>
              <p>${c.bento.desc}</p>
            </div>
            <div class="bento-stats">
              <div class="bstat"><span>${c.bento.stat1Label}</span><span class="mono">${c.bento.stat1Val}</span></div>
              <div class="bstat"><span>${c.bento.stat2Label}</span><span class="mono">${c.bento.stat2Val}</span></div>
            </div>
          </div>
          <div class="bento-media" data-demo-player>
            ${demoVideo(lang, 2, c.hero.stageTabs[2])}
            ${demoControl(x.play, 'demo-ctrl')}
          </div>
        </div>
        <div class="bento-grid3">
          ${c.bento.cells.map((cell) => `
          <div class="bento-cell">
            <div class="bento-cell-head">
              ${SVG[cell.icon]}
              <h3>${cell.title}</h3>
            </div>
            <p>${cell.desc}</p>
            ${cell.link ? `<a class="bento-link" href="plugins/">${cell.link}</a>` : ""}
          </div>`).join("")}
        </div>
      </div>
    </div>
  </section>

  <!-- Local-first & Engineering Transparency -->
  <section class="band-paper sec">
    <div class="wrap">
      <div class="sec-head" style="margin-bottom:10px;">
        <div>
          <div class="eyebrow">${c.local.eyebrow}</div>
          <h2>${c.local.h2}</h2>
        </div>
      </div>
      <div class="local-grid">
        <div class="tree-box">
          <div class="tree-head">
            <span class="mono">${c.local.treeTitle}</span>
            <span class="tag">${c.local.treeBadge}</span>
          </div>
          <div class="tree-body mono">
            ${c.local.treeLines.map((l) => `
            <div class="tree-line">
              <span class="tree-path">├─ ${l.path}</span>
              <span class="tree-cmt">${l.comment}</span>
            </div>`).join("")}
          </div>
          <div class="snippet-body mono">
            <div class="snippet-file">${c.local.snippetTitle}</div>
            ${c.local.snippetLines.map((s) => `<div>${s}</div>`).join("")}
          </div>
        </div>

        <div class="flow-col">
          <div class="flow-list">
            ${c.local.flowNodes.map((n) => `
            <div class="flow-row">
              <span class="flow-tag">${n.tag}</span>
              <div>
                <strong>${n.title}</strong><span>${n.desc}</span>
              </div>
            </div>`).join("")}
          </div>
          <div class="promise-list">
            ${c.local.promises.map((p) => `<div class="promise-item">${SVG.check}<span>${p}</span></div>`).join("")}
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Quick Start -->
  <section id="quick-start" class="band-warm sec">
    <div class="wrap">
      <div class="sec-head" style="margin-bottom:10px;">
        <div>
          <div class="eyebrow">${c.install.eyebrow}</div>
          <h2>${c.install.h2}</h2>
        </div>
      </div>
      <div class="install-box">
        <div class="install-tabs">
          <div class="tab-group" role="tablist" aria-label="${c.nav.cta}">
            ${c.install.tabs.map((t, i) => `<button type="button" id="install-tab-${i}" role="tab" aria-controls="install-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-install="${i}" class="tab ${i === 0 ? "active" : ""}">${t}</button>`).join("")}
          </div>
          <div class="plat-label mono">${c.install.platform}</div>
        </div>
        ${[c.install.cmd, SOURCE_COMMAND, x.prompt].map((text, i) => `
        <div role="tabpanel" id="install-panel-${i}" aria-labelledby="install-tab-${i}" ${i === 0 ? '' : 'hidden'}>
          ${i > 0 ? `<p class="install-help">${x.help[i - 1]}</p>` : ''}
          <div class="cmd-row">
            <pre class="cmd-code mono">${i === 0 ? '<span class="cmd-prompt" aria-hidden="true">$</span>' : ''}<code>${escapeHtml(text)}</code></pre>
            <button type="button" class="copy-btn" data-copy-code>${SVG.copy}<span>${c.install.copyBtn}</span></button>
          </div>
          <div class="install-foot">
            ${i === 0 ? `<div class="steps-inline">${c.install.steps.map((step) => `<span class="step-i"><span class="step-n mono">${step.n}</span>${step.text}</span>`).join('')}</div>` : ''}
            <div class="audit-links">${c.install.links.map((label, n) => `<a href="${INSTALL_LINKS[n]}">${label}</a>`).join(' · ')}</div>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <!-- Compact Collapsible FAQ -->
  <section class="band-paper sec" style="padding:14px 0 14px;">
    <div class="wrap">
      <div class="sec-head" style="margin-bottom:8px;">
        <div style="display:flex;align-items:baseline;gap:12px;">
          <span class="eyebrow muted">${c.faq.eyebrow}</span>
          <h2 style="font-size:20px;margin:0;">${c.faq.h2}</h2>
        </div>
      </div>
      <div class="faq-grid">
        ${c.faq.items.map((item, i) => `
        <details class="faq-item" data-faq="${i}">
          <summary class="faq-q"><span>${item.q}</span><span class="faq-chevron">${SVG.chevronDown}</span></summary>
          <p>${x.faq[i]} <a href="${FAQ_LINKS[lang][i]}">${c.nav.docs} ↗</a></p>
        </details>`).join('')}
      </div>
    </div>
  </section>

  </main>
  ${footer(lang)}
`;
}
