const screenshot = (name, lang) => `assets/${name}${lang === 'en' ? '-en' : ''}.webp`;
export const ASSETS = {
  avatar: 'assets/avatar-64.png',
  heroZh: screenshot('hero-showcase', 'zh'),
  heroEn: screenshot('hero-showcase', 'en'),
  wikiZh: screenshot('tide-wiki-graph', 'zh'),
  wikiEn: screenshot('tide-wiki-graph', 'en'),
  subtaskZh: screenshot('tide-subtask-board', 'zh'),
  subtaskEn: screenshot('tide-subtask-board', 'en'),
};

export const COPY = {
  zh: {
    langAttr: "zh-CN",
    nav: {
      features: "架构特性",
      shop: "喵喵当铺",
      docs: "文档",
      github: "GitHub",
      cta: "快速部署",
    },
    hero: {
      eyebrow: "v1.7.0 · Apache-2.0 开源 · 自部署 Personal Agent",
      h1: "自部署 Personal Agent<br/>与本地 AI 工作台",
      lead: "轻量主会话承接即时对话与决策，多模型异步编排后台任务，长期偏好与知识沉淀为本地 Markdown 与 Living Wiki。",
      ctaPrimary: "快速部署",
      ctaSecondary: "浏览喵喵当铺",
      catNote: "Neko（猫）：独立安静，平时不打扰，复杂任务在后台自主推进，随日常协作持续适配你的工作方式。",
      loopCtrl: "10s 静默循环 · 暂停",
      stageTabs: ["主会话与 PWA", "Living Wiki 图谱", "异步编排看板"],
      compatLabel: "已接入运行时",
      compatModels: ["Codex CLI", "Claude Code", "DeepSeek", "Ollama", "runtime_provider"],
      compatNote: "自动发现本机已登录 CLI · 不修改原有配置",
      img: ASSETS.heroZh,
    },
    mental: [
      {
        num: "01",
        title: "持续习得偏好与规则",
        desc: "从日常对话提炼协作习惯、输出规范与模型路由偏好，落盘为可读可改的本地 Markdown 文件。",
      },
      {
        num: "02",
        title: "轻量主会话 + 异步后台编排",
        desc: "主会话专注问答与拍板；改码、评审、调研等耗时任务按依赖关系在后台并发执行。",
      },
      {
        num: "03",
        title: "分层记忆与 Living Wiki",
        desc: "长期规则常驻前缀，个人画像与知识图谱按需检索，兼顾低延迟与跨周上下文连续性。",
      },
    ],
    memory: {
      eyebrow: "01 / 记忆与偏好体系",
      h2: "可控的长期记忆与偏好系统",
      sub: "明文落盘 · 全链路生效 · 溯源回滚",
      sliceA: {
        userMsg: "整理 v1.7.0 发布说明，直接输出完整变更清单，并派 Claude 做文案审校。",
        replyText: "已按 behavior.md「结论先行」规范整理 4 项核心变更，文案审校已异步派发至 Claude；代码差异核对按路由偏好交由 Codex 执行。",
        citeLabel: "命中记忆",
        cites: ["behavior.md · 结论先行", "routing · 代码任务 → Codex"],
        citeAction: "溯源 · 回滚",
        conflictTitle: "偏好冲突确认",
        conflictDesc: "当前请求与 behavior.md「发布前先输出 3 条摘要」冲突，请选择处理策略：",
        conflictBtns: ["仅本次例外", "沿用原规则", "更新 behavior.md"],
        bullets: [
          {
            title: "Markdown 偏好沉淀",
            desc: "个人画像、协作规则与模型路由写入 memory/profile.md、behavior.md、instructions.md，直接可读可改，无需维护冗长 System Prompt。",
          },
          {
            title: "全链路默认生效",
            desc: "规则与路由偏好同时贯通主会话与后台子任务派发，代码修改、只读评审、调研自动匹配指定 Runner 与模型。",
          },
          {
            title: "溯源、回滚与防投毒",
            desc: "冲突前弹窗确认；每条记忆支持溯源到原始对话、查看修订历史与一键回滚，并隔离外部网页/文档内容防止污染记忆。",
          },
        ],
      },
      sliceB: {
        bullets: [
          {
            title: "四层按需组装",
            desc: "规则常驻前缀利于缓存复用，画像与近期摘要按预算与相关性动态注入，避免全量历史拖慢首字延迟。",
          },
          {
            title: "Living Wiki 与知识图谱",
            desc: "跨多轮对话自动沉淀为结构化本地 Wiki 与关联图谱，回复附带引用胶囊标明实际命中的记忆与页面。",
          },
          {
            title: "定期复核防漂移",
            desc: "长期未验证的画像与规则条目自动进入复核队列，防止过时偏好静默影响决策。",
          },
        ],
        img: ASSETS.wikiZh,
        winTitle: "Living Wiki 工作台与知识图谱",
      },
    },
    bento: {
      eyebrow: "02 / 后台编排与多端协作",
      h2: "异步任务编排与多端统一工作流",
      desc: "独立子任务并发执行，前后置任务声明依赖自动串接为流水线；主会话保持非阻塞，关键方案选择与风险审批通过交互卡闭环。",
      stat1Label: "并发与依赖流水线",
      stat1Val: "queue / pipeline · 2 组运行中",
      stat2Label: "多模型路由",
      stat2Val: "Codex · Claude · DeepSeek",
      img: ASSETS.subtaskZh,
      cells: [
        {
          icon: "route",
          title: "任务内追问与中途纠偏（queue / steer）",
          desc: "在子任务独立上下文持续追问；默认 queue 顺序接续，必要时切 steer 软中断当前步骤调整方向。",
        },
        {
          icon: "code",
          title: "多模型与 CLI Runner 统一路由",
          desc: "自动发现本机 Codex / Claude CLI，兼容 DeepSeek、Ollama 与 runtime_provider 自定义扩展。",
        },
        {
          icon: "phone",
          title: "桌面 + iPhone PWA 跨端决策卡",
          desc: "扫码配对全屏 PWA，移动端实时同步晨报、流水线状态与跨端防重放交互确认卡。",
          link: "探索喵喵当铺 →",
        },
      ],
    },
    local: {
      eyebrow: "03 / 本地优先架构与安全边界",
      h2: "明文文件存储与明确的安全边界",
      treeTitle: "~/.neko/",
      treeBadge: "Markdown + SQLite",
      treeLines: [
        { path: "memory/profile.md", comment: "# 个人画像（按相关性与预算注入）" },
        { path: "memory/behavior.md", comment: "# 协作规范与模型路由偏好" },
        { path: "wiki/", comment: "# Living Wiki 互联专页与 Git 快照" },
        { path: "chats/", comment: "# 会话记录、压缩摘要与附件索引" },
      ],
      snippetTitle: "memory/behavior.md",
      snippetLines: [
        "- output: 结论先行，关键变更使用条目列出",
        "- routing: code_edit → codex, prose_review → claude",
      ],
      flowNodes: [
        { tag: "本机", title: "127.0.0.1 本机免密", desc: "回环直连免密；非本机来源强制校验 0600 主令牌" },
        { tag: "外网", title: "强口令 + 同源校验", desc: "远程反代或隧道强制鉴权与同源检查，高风险按级审批" },
        { tag: "出网", title: "云端模型按需出网", desc: "数据默认仅落盘本机；仅在主动调用云端模型时出网" },
      ],
      promises: [
        "无云端账号与订阅绑定，数据目录可整体备份、版本化与迁移",
        "Apache-2.0 协议开源，受控运行器与安装脚本公开可审计",
      ],
    },
    install: {
      eyebrow: "04 / 快速部署",
      h2: "单命令部署到本地环境",
      tabs: ["Release 安装包", "命令行 / 源码", "AI 辅助部署"],
      platform: "macOS · Linux · Windows (WSL) · iPhone PWA",
      cmd: "curl -fsSLo install.sh https://github.com/Browallia/neko-agent/releases/latest/download/install.sh && bash install.sh",
      copyBtn: "复制",
      links: ["install.sh", "GitHub Releases", "SHA-256 Checksums", "部署与运维文档"],
      steps: [
        { n: "1", text: "启动 current/start.sh 访问 127.0.0.1:8000" },
        { n: "2", text: "自动发现本机 CLI 或绑定模型 API" },
        { n: "3", text: "终端二维码配对移动端 PWA" },
      ],
    },
    faq: {
      eyebrow: "FAQ",
      h2: "架构与部署常见问答",
      items: [
        { q: "外部网页或文档内容如何进行防注入隔离，避免污染长期记忆？" },
        { q: "四层按需检索如何兼顾首字延迟、缓存复用与跨周上下文连续性？" },
        { q: "移动端 PWA 跨网访问本机 Neko 时的鉴权与安全边界是什么？" },
        { q: "纯静态主题插件与 Python 进程内插件的权限模型有何差异？" },
      ],
    },
    footer: {
      left: "Neko · Apache-2.0 开源自部署 Personal Agent 与本地 AI 工作台",
      links: ["运维文档", "插件 SDK", "喵喵当铺", "Releases", "GitHub"],
    },
    shop: {
      title: "喵喵当铺",
      sub: "基于 YAML/JSON 清单与声明式权限；分发包经 SHA-256 校验，深链唤起本机确认，不静默安装。",
      searchPlaceholder: "搜索插件 ID、能力或维护者…",
      submitLink: "提交插件清单 →",
      filters: ["全部", "健康与数据", "静态主题", "通知与隧道", "模型与研发"],
      importBtn: "安装",
      inspector: {
        previewTitle: "Apple Health 日报 · 渲染预览",
        previewMetrics: [
          { k: "恢复指数", v: "86%" },
          { k: "深度睡眠", v: "2h 14m" },
          { k: "静息心率", v: "54 bpm" },
        ],
        sourceLink: "源码 ↗",
        targetLabel: "目标实例",
      },
    },
  },
  en: {
    langAttr: "en",
    nav: {
      features: "Features",
      shop: "Neko Bazaar",
      docs: "Docs",
      github: "GitHub",
      cta: "Quick Start",
    },
    hero: {
      eyebrow: "v1.7.0 · Apache-2.0 · Local-First Personal Agent",
      h1: "Self-hosted Personal Agent<br/>& local AI workbench.",
      lead: "A lightweight main thread for live decisions, async multi-model orchestration in the background, and long-term memory stored as local Markdown & a Living Wiki.",
      ctaPrimary: "Quick Start",
      ctaSecondary: "Neko Bazaar",
      catNote: "Neko (cat): quiet and independent—runs complex work in the background and adapts to your workflow over time.",
      loopCtrl: "10s silent loop · Pause",
      stageTabs: ["Main Thread & PWA", "Living Wiki Graph", "Sub-task Board"],
      compatLabel: "Runtimes",
      compatModels: ["Codex CLI", "Claude Code", "DeepSeek", "Ollama", "runtime_provider"],
      compatNote: "Auto-discovers local CLIs · Leaves existing configs untouched",
      img: ASSETS.heroEn,
    },
    mental: [
      {
        num: "01",
        title: "Continuous preference learning",
        desc: "Distills habits, output norms, and model routing into editable local Markdown.",
      },
      {
        num: "02",
        title: "Main thread + async orchestration",
        desc: "Keep live chat fast while edits, reviews, and research run in async pipelines.",
      },
      {
        num: "03",
        title: "Layered memory & Living Wiki",
        desc: "Static rules stay cached in prefix; profiles and wiki graphs load on demand.",
      },
    ],
    memory: {
      eyebrow: "01 / Memory & Preference System",
      h2: "Traceable long-term memory & preference system",
      sub: "Plain Markdown · End-to-end routing · Reversible",
      sliceA: {
        userMsg: "Draft the v1.7.0 release notes as a full changelog, and dispatch copy review to Claude.",
        replyText: "Compiled 4 key changes following behavior.md (conclusion-first) and dispatched copy review to Claude in the background. Code verification remains routed to Codex.",
        citeLabel: "Cited",
        cites: ["behavior.md · conclusion-first", "routing · code → Codex"],
        citeAction: "Trace · Rollback",
        conflictTitle: "Preference conflict",
        conflictDesc: "Conflicts with behavior.md (3-bullet summary first). Resolution:",
        conflictBtns: ["One-time exception", "Keep rule", "Update behavior.md"],
        bullets: [
          {
            title: "Markdown preference store",
            desc: "Profiles, rules, and routing save to memory/profile.md, behavior.md, and instructions.md—editable directly.",
          },
          {
            title: "Applied end to end",
            desc: "Rules and routing span both main chat and sub-tasks, matching edits, reviews, and research to designated runners.",
          },
          {
            title: "Provenance, rollback & isolation",
            desc: "Conflicts prompt inline; every entry supports tracing and rollback, while external web/doc content is isolated.",
          },
        ],
      },
      sliceB: {
        bullets: [
          {
            title: "Four-layer on-demand assembly",
            desc: "Rules stay in a stable prefix for cache reuse; profiles and recent summaries inject by relevance and token budget without slowing TTFT.",
          },
          {
            title: "Living Wiki & knowledge graph",
            desc: "Sessions distill into interlinked local Markdown pages and a graph; replies cite exact memory and page hits.",
          },
          {
            title: "Scheduled review against drift",
            desc: "Long-unverified profile and rule entries enter a periodic review queue so stale preferences never silently skew decisions.",
          },
        ],
        img: ASSETS.wikiEn,
        winTitle: "Living Wiki & Knowledge Graph",
      },
    },
    bento: {
      eyebrow: "02 / Async Orchestration & Multi-Device",
      h2: "Background pipelines & cross-device control",
      desc: "Independent sub-tasks run concurrently while dependent steps chain into pipelines. The main thread stays non-blocking, surfacing inline cards only for decisions and risk approvals.",
      stat1Label: "Concurrency & pipelines",
      stat1Val: "queue / pipeline · 2 active",
      stat2Label: "Routed models",
      stat2Val: "Codex · Claude · DeepSeek",
      img: ASSETS.subtaskEn,
      cells: [
        {
          icon: "route",
          title: "In-task follow-ups (queue / steer)",
          desc: "Follow up inside any sub-task's own context—queue behind the active step or steer to redirect mid-run.",
        },
        {
          icon: "code",
          title: "Unified CLI & API routing",
          desc: "Auto-discovers local Codex / Claude CLIs alongside DeepSeek, Ollama, and custom runtime_provider plugins.",
        },
        {
          icon: "phone",
          title: "Desktop + iPhone PWA decision cards",
          desc: "Scan QR for a full-screen PWA with morning briefs, pipeline status, and deduplicated approval cards.",
          link: "Explore Neko Bazaar →",
        },
      ],
    },
    local: {
      eyebrow: "03 / Local-First Architecture & Security",
      h2: "Plain-text storage & explicit security boundaries",
      treeTitle: "~/.neko/",
      treeBadge: "Markdown + SQLite",
      treeLines: [
        { path: "memory/profile.md", comment: "# User profile (budgeted retrieval)" },
        { path: "memory/behavior.md", comment: "# Working rules & model routing" },
        { path: "wiki/", comment: "# Living Wiki pages & Git snapshots" },
        { path: "chats/", comment: "# Sessions, compactions & indexes" },
      ],
      snippetTitle: "memory/behavior.md",
      snippetLines: [
        "- output: conclusion-first, structured bullet diffs",
        "- routing: code_edit → codex, prose_review → claude",
      ],
      flowNodes: [
        { tag: "Local", title: "127.0.0.1 loopback", desc: "Passwordless locally; remote requires 0600 master token" },
        { tag: "Remote", title: "Token + origin auth", desc: "Enforces token & origin checks; risky ops gate by tier" },
        { tag: "Egress", title: "Opt-in cloud egress", desc: "Local by default; egress only for cloud models you invoke" },
      ],
      promises: [
        "No cloud account or lock-in—back up, version, or migrate your data directory anytime",
        "Apache-2.0 licensed with auditable install scripts, release manifests, and runner lifecycle",
      ],
    },
    install: {
      eyebrow: "04 / Quick Start",
      h2: "Deploy locally in one command",
      tabs: ["Release Package", "CLI / Source", "AI-Assisted Setup"],
      platform: "macOS · Linux · Windows (WSL) · iPhone PWA",
      cmd: "curl -fsSLo install.sh https://github.com/Browallia/neko-agent/releases/latest/download/install.sh && bash install.sh",
      copyBtn: "Copy",
      links: ["install.sh", "GitHub Releases", "SHA-256 Checksums", "Ops Docs"],
      steps: [
        { n: "1", text: "Run current/start.sh & open 127.0.0.1:8000" },
        { n: "2", text: "Detect local CLIs or bind API keys" },
        { n: "3", text: "Scan QR to pair mobile PWA" },
      ],
    },
    faq: {
      eyebrow: "FAQ",
      h2: "Architecture & deployment FAQ",
      items: [
        { q: "How are external web pages and documents isolated from memory writes?" },
        { q: "How does four-layer on-demand retrieval control TTFT and token cost?" },
        { q: "What is the auth and transport boundary for remote mobile PWA access?" },
        { q: "How do permission models differ between static theme and Python plugins?" },
      ],
    },
    footer: {
      left: "Neko · Apache-2.0 Open-Source Self-Hosted Personal Agent & Local AI Workbench",
      links: ["Ops Docs", "Plugin SDK", "Neko Bazaar", "Releases", "GitHub"],
    },
    shop: {
      title: "Neko Bazaar",
      sub: "Backed by YAML/JSON manifests, declarative permissions, and SHA-256 checksums. Deep links open a local confirmation dialog—never silent install.",
      searchPlaceholder: "Search plugins or authors…",
      submitLink: "Submit manifest →",
      filters: ["All", "Health & Data", "Static Themes", "Alerts & Tunnel", "Models & Dev"],
      importBtn: "Install",
      inspector: {
        previewTitle: "Apple Health Brief · Preview",
        previewMetrics: [
          { k: "Recovery", v: "86%" },
          { k: "Deep Sleep", v: "2h 14m" },
          { k: "Resting HR", v: "54 bpm" },
        ],
        sourceLink: "Source ↗",
        targetLabel: "Target instance",
      },
    },
  },
};
