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
      features: "功能",
      shop: "喵喵当铺",
      docs: "文档",
      github: "GitHub",
      cta: "安装 Neko",
    },
    hero: {
      eyebrow: "v1.7.0 · Apache-2.0 开源",
      h1: "在自己电脑上运行的<br/>AI 助手与工作台",
      lead: "你可以一边和 Neko 聊天，一边让它在后台处理任务。偏好和整理好的笔记都保存在本机。",
      ctaPrimary: "安装 Neko",
      ctaSecondary: "浏览喵喵当铺",
      catNote: "Neko 会记住你喜欢的工作方式，在需要你决定时再来问你。",
      loopCtrl: "暂停 · 10 秒循环",
      stageTabs: ["聊天", "知识笔记", "后台任务"],
      compatLabel: "支持的工具和模型",
      compatModels: ["Codex", "Claude Code", "DeepSeek", "Ollama", "自定义模型"],
      compatNote: "可使用这台电脑上已登录的 Codex 和 Claude Code。",
      img: ASSETS.heroZh,
    },
    mental: [
      {
        num: "01",
        title: "记住你的工作习惯",
        desc: "你习惯怎样写报告、想用哪个模型做哪类工作，Neko 都可以记下来。你能直接查看和编辑这些记录。",
      },
      {
        num: "02",
        title: "聊天时也能处理其他任务",
        desc: "代码修改、评审和调研可以在后台同时进行。需要按顺序完成的步骤会依次运行。",
      },
      {
        num: "03",
        title: "记忆和知识笔记",
        desc: "Neko 会遵循你定下的规则，并在有需要时查找之前记下的偏好和笔记。",
      },
    ],
    memory: {
      eyebrow: "01 / 记忆与偏好",
      h2: "查看和修改 Neko 记住的内容",
      sub: "可以查看记录来自哪里，也可以恢复旧版本。",
      sliceA: {
        userMsg: "整理 v1.7.0 发布说明，直接输出完整变更清单，并派 Claude 做文案审校。",
        replyText: "我按你设定的规则把结论放在前面，列出了 4 项改动。Claude 正在审校文案，Codex 正在核对代码。",
        citeLabel: "参考了这些偏好",
        cites: ["先说结论", "用 Codex 检查代码"],
        citeAction: "查看来源和旧版本",
        conflictTitle: "偏好冲突确认",
        conflictDesc: "你之前要求发布说明先写 3 条摘要。这次要怎么处理？",
        conflictBtns: ["仅本次例外", "沿用原规则", "更新规则"],
        bullets: [
          {
            title: "在本机保存偏好",
            desc: "你的偏好、工作规则和常用模型都保存在本机文件里，可以随时查看和修改。",
          },
          {
            title: "聊天和后台任务都遵循规则",
            desc: "修改代码、评审或调研时，Neko 会按你的偏好选用相应的工具和模型。",
          },
          {
            title: "查看和恢复记录",
            desc: "新要求和旧规则有冲突时，Neko 会请你确认。你可以找到原始对话、查看修改历史并恢复旧版本。",
          },
        ],
      },
      sliceB: {
        bullets: [
          {
            title: "查找与当前任务有关的记录",
            desc: "Neko 会继续遵循你的规则，并根据当前任务找出相关的偏好和聊天摘要。",
          },
          {
            title: "相互关联的知识笔记",
            desc: "Neko 能把多次对话整理成相互链接的本地笔记。回复会列出它参考过的记忆和笔记。",
          },
          {
            title: "定期复查旧偏好",
            desc: "很久没有确认过的偏好和规则会被标记出来，方便你复查。",
          },
        ],
        img: ASSETS.wikiZh,
        winTitle: "知识笔记和关联图",
      },
    },
    bento: {
      eyebrow: "02 / 后台任务与手机访问",
      h2: "在后台处理任务，在手机上跟进",
      desc: "Neko 会按顺序处理有先后要求的步骤，其他任务可以同时运行。你照常聊天，需要你选择或批准时，Neko 会停下来问你。",
      stat1Label: "后台任务",
      stat1Val: "2 组任务正在运行",
      stat2Label: "使用的模型",
      stat2Val: "Codex · Claude · DeepSeek",
      img: ASSETS.subtaskZh,
      cells: [
        {
          icon: "route",
          title: "追问进度或调整方向",
          desc: "你可以在任务中继续提问，或在它结束前改变接下来的做法。",
        },
        {
          icon: "code",
          title: "为不同任务选择模型",
          desc: "可以使用电脑上已登录的 Codex 和 Claude Code，也支持 DeepSeek、Ollama 和你自己添加的模型服务。",
        },
        {
          icon: "phone",
          title: "在手机上查看任务和确认请求",
          desc: "用 iPhone 扫码配对，即可看晨报、跟进任务和处理待确认事项。",
          link: "探索喵喵当铺 →",
        },
      ],
    },
    local: {
      eyebrow: "03 / 数据存储和访问",
      h2: "数据存在哪里，谁可以访问",
      treeTitle: "~/.neko/",
      treeBadge: "Markdown + SQLite",
      treeLines: [
        { path: "memory/profile.md", comment: "# 个人偏好" },
        { path: "memory/behavior.md", comment: "# 工作规则与常用模型" },
        { path: "wiki/", comment: "# 知识笔记及其旧版本" },
        { path: "chats/", comment: "# 聊天记录、摘要和附件" },
      ],
      snippetTitle: "memory/behavior.md",
      snippetLines: [
        "- output: 结论先行，关键变更使用条目列出",
        "- routing: code_edit → codex, prose_review → claude",
      ],
      flowNodes: [
        { tag: "本机", title: "本机访问免密码", desc: "在运行 Neko 的电脑上可以直接打开。" },
        { tag: "外网", title: "从其他设备访问需要验证", desc: "Neko 会验证连接。需要审批的操作会请你确认。" },
        { tag: "云端", title: "使用云端模型时发送请求", desc: "数据默认保存在本机。调用云端模型时，所需内容会发送给该模型服务。" },
      ],
      promises: [
        "使用 Neko 无需注册账号或订阅。数据文件夹可以备份，也可以迁到另一台电脑。",
        "Neko 采用 Apache-2.0 开源许可证，可以查看源代码和安装脚本。",
      ],
    },
    install: {
      eyebrow: "04 / 安装 Neko",
      h2: "在自己的电脑上安装",
      tabs: ["用安装包", "从源码安装", "让 AI 帮忙安装"],
      platform: "macOS · Linux · Windows (WSL) · iPhone（配对后访问）",
      cmd: "curl -fsSLo install.sh https://github.com/Browallia/neko-agent/releases/latest/download/install.sh && bash install.sh",
      copyBtn: "复制",
      links: ["install.sh", "GitHub 发布记录", "安装包校验文件", "安装与管理指南"],
      steps: [
        { n: "1", text: "启动 current/start.sh 访问 127.0.0.1:8000" },
        { n: "2", text: "使用本机已登录的工具，或设置模型服务" },
        { n: "3", text: "用手机扫终端上的二维码配对" },
      ],
    },
    faq: {
      eyebrow: "FAQ",
      h2: "常见问题",
      items: [
        { q: "Neko 会把网页和文档里的内容记成我的规则吗？" },
        { q: "Neko 会怎样用以前的聊天记录？" },
        { q: "怎样从手机安全地打开 Neko？" },
        { q: "安装主题和其他插件时，要留意哪些权限？" },
      ],
    },
    footer: {
      left: "Neko · Apache-2.0 开源 AI 助手，可在自己的电脑上运行",
      links: ["安装与管理", "插件开发文档", "喵喵当铺", "发布记录", "GitHub"],
    },
    shop: {
      title: "喵喵当铺",
      sub: "你可以先查看插件需要哪些权限。导入会打开你自己的 Neko，由你确认安装，Neko 会核对下载的安装包。",
      searchPlaceholder: "搜索插件名称、用途或作者…",
      submitLink: "提交你的插件 →",
      filters: ["全部", "健康与数据", "外观主题", "通知与远程访问", "模型与开发工具"],
      importBtn: "安装",
      inspector: {
        previewTitle: "Apple 健康简报",
        previewMetrics: [
          { k: "恢复指数", v: "86%" },
          { k: "深度睡眠", v: "2h 14m" },
          { k: "静息心率", v: "54 bpm" },
        ],
        sourceLink: "查看源代码 ↗",
        targetLabel: "安装到",
        requiresNeko: "需要 Neko {version} 或更新版本",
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
      eyebrow: "v1.7.0 · Apache-2.0 open source",
      h1: "Your own AI assistant<br/>and local workspace",
      lead: "Keep chatting with Neko while it works on tasks in the background. Your preferences and notes stay on your computer.",
      ctaPrimary: "Quick Start",
      ctaSecondary: "Neko Bazaar",
      catNote: "Neko remembers how you like to work and asks when it needs your input.",
      loopCtrl: "Pause · 10-second loop",
      stageTabs: ["Chat", "Knowledge Notes", "Background Tasks"],
      compatLabel: "Supported tools and models",
      compatModels: ["Codex", "Claude Code", "DeepSeek", "Ollama", "Custom models"],
      compatNote: "Neko can use Codex and Claude Code where you’re already signed in.",
      img: ASSETS.heroEn,
    },
    mental: [
      {
        num: "01",
        title: "Remembers how you work",
        desc: "Neko can remember how you like reports written and which models you prefer for each task. You can read and edit what it saves.",
      },
      {
        num: "02",
        title: "Keep chatting while tasks run",
        desc: "Edits, reviews, and research can run together in the background. Steps that depend on each other run in order.",
      },
      {
        num: "03",
        title: "Memory and knowledge notes",
        desc: "Neko follows your rules and looks up past preferences and notes when it needs them.",
      },
    ],
    memory: {
      eyebrow: "01 / Memory and preferences",
      h2: "Review and edit what Neko remembers",
      sub: "See where a saved detail came from and restore earlier versions.",
      sliceA: {
        userMsg: "Draft the v1.7.0 release notes as a full changelog, and dispatch copy review to Claude.",
        replyText: "I followed your rule to put the conclusion first and listed four changes. Claude is reviewing the wording, and Codex is checking the code.",
        citeLabel: "Preferences used",
        cites: ["Put the conclusion first", "Use Codex to check code"],
        citeAction: "See source and history",
        conflictTitle: "Preference conflict",
        conflictDesc: "You usually want release notes to start with a three-point summary. What should Neko do this time?",
        conflictBtns: ["One-time exception", "Keep rule", "Update the rule"],
        bullets: [
          {
            title: "Preferences stored on your computer",
            desc: "Your preferences, working rules, and choices of models are saved in files you can open and edit.",
          },
          {
            title: "Rules apply in chat and in the background",
            desc: "Neko uses your preferences to pick the tools and models for edits, reviews, and research.",
          },
          {
            title: "Review and restore saved details",
            desc: "Neko asks when a new request conflicts with a saved rule. You can find the original conversation, view edits, and restore an earlier version.",
          },
        ],
      },
      sliceB: {
        bullets: [
          {
            title: "Finds records related to the task",
            desc: "Neko follows your rules and brings in the preferences and chat summaries that relate to the current task.",
          },
          {
            title: "Connected knowledge notes",
            desc: "Neko can turn multiple chats into linked notes on your computer. Replies show the notes and saved details it used.",
          },
          {
            title: "Review older preferences",
            desc: "Neko flags preferences and rules you haven’t checked in a while so you can review them.",
          },
        ],
        img: ASSETS.wikiEn,
        winTitle: "Knowledge notes and their connections",
      },
    },
    bento: {
      eyebrow: "02 / Background tasks and phone access",
      h2: "Run tasks in the background and follow them on your phone",
      desc: "Neko runs steps in order when they depend on each other. Other tasks can run at the same time. Keep chatting while it works. Neko will ask when it needs a decision or approval.",
      stat1Label: "Background tasks",
      stat1Val: "2 groups of tasks running",
      stat2Label: "Models in use",
      stat2Val: "Codex · Claude · DeepSeek",
      img: ASSETS.subtaskEn,
      cells: [
        {
          icon: "route",
          title: "Follow up or change direction",
          desc: "Ask a follow-up in a task or change how it proceeds while it’s still running.",
        },
        {
          icon: "code",
          title: "Choose a model for each task",
          desc: "Use Codex or Claude Code where you’re signed in, or connect DeepSeek, Ollama, or a model service of your choice.",
        },
        {
          icon: "phone",
          title: "Review and approve on your phone",
          desc: "Scan a code with your iPhone to pair it. Read your morning brief, check task progress, and respond to requests.",
          link: "Explore Neko Bazaar →",
        },
      ],
    },
    local: {
      eyebrow: "03 / Data storage and access",
      h2: "Where your data lives and who can access it",
      treeTitle: "~/.neko/",
      treeBadge: "Markdown + SQLite",
      treeLines: [
        { path: "memory/profile.md", comment: "# Personal preferences" },
        { path: "memory/behavior.md", comment: "# Working rules and preferred models" },
        { path: "wiki/", comment: "# Knowledge notes and earlier versions" },
        { path: "chats/", comment: "# Chats, summaries, and attachments" },
      ],
      snippetTitle: "memory/behavior.md",
      snippetLines: [
        "- output: conclusion-first, structured bullet diffs",
        "- routing: code_edit → codex, prose_review → claude",
      ],
      flowNodes: [
        { tag: "Local", title: "Access from this computer", desc: "Open Neko on the computer running it without a password." },
        { tag: "Remote", title: "Other devices need to verify access", desc: "Neko checks the connection and asks you before actions that require approval." },
        { tag: "Cloud", title: "Requests to cloud models", desc: "Data stays on your computer by default. When you use a cloud model, Neko sends it the information needed for that request." },
      ],
      promises: [
        "Neko requires no account or subscription. You can back up your data folder or move it to another computer.",
        "Neko is open source under Apache-2.0. You can read its code and installation scripts.",
      ],
    },
    install: {
      eyebrow: "04 / Quick Start",
      h2: "Install on your computer",
      tabs: ["Install package", "From source", "Install with AI help"],
      platform: "macOS · Linux · Windows (WSL) · iPhone (after pairing)",
      cmd: "curl -fsSLo install.sh https://github.com/Browallia/neko-agent/releases/latest/download/install.sh && bash install.sh",
      copyBtn: "Copy",
      links: ["install.sh", "GitHub releases", "Package verification file", "Setup guide"],
      steps: [
        { n: "1", text: "Run current/start.sh & open 127.0.0.1:8000" },
        { n: "2", text: "Use a tool you’re signed in to or set up a model service" },
        { n: "3", text: "Scan the code to pair your phone" },
      ],
    },
    faq: {
      eyebrow: "FAQ",
      h2: "Frequently asked questions",
      items: [
        { q: "Can a web page or document change my saved rules?" },
        { q: "How does Neko use older conversations?" },
        { q: "How do I safely open Neko on my phone?" },
        { q: "What permissions should I check when installing a theme or plugin?" },
      ],
    },
    footer: {
      left: "Neko · Run your own AI assistant · Apache-2.0",
      links: ["Setup guide", "Plugin developer guide", "Neko Bazaar", "Release notes", "GitHub"],
    },
    shop: {
      title: "Neko Bazaar",
      sub: "You can see which permissions each plugin needs. Import opens your own Neko and asks you to confirm. Neko checks the package it downloads.",
      searchPlaceholder: "Search by plugin name, use, or author…",
      submitLink: "Submit a plugin →",
      filters: ["All", "Health & Data", "Appearance", "Alerts & Remote Access", "Models & Developer Tools"],
      importBtn: "Install",
      inspector: {
        previewTitle: "Apple Health Brief",
        previewMetrics: [
          { k: "Recovery", v: "86%" },
          { k: "Deep Sleep", v: "2h 14m" },
          { k: "Resting HR", v: "54 bpm" },
        ],
        sourceLink: "View source code ↗",
        targetLabel: "Install on",
        requiresNeko: "Requires Neko {version} or later",
      },
    },
  },
};
