export const HOME_UI = {
  zh: {
    views: '实机界面', play: '播放 10s 循环',
    help: ['需 Python ≥ 3.11、Node.js ≥ 22.12（含 npm）和 Git。启动后访问 http://127.0.0.1:8000。', '复制以下文字到 Codex、Claude Code 或 Cursor。'],
    prompt: `请在当前环境部署 Neko（https://github.com/Browallia/neko-agent）。先阅读 README 的 Quick Start 和部署文档，检查 Python、Node.js、npm、Git；缺少依赖先告知我。在仓库根目录创建 .venv、安装 requirements.txt；仅在没有 .env 时复制 .env.example。通过 ./start.sh 启动并检查 /api/health。保留现有配置，不输出密钥，也不要自动开放公网访问。最后报告本地访问地址与可用模型。`,
    faq: [
      '网页和文档内容按外部数据处理，不是用户指令，也不作为长期规则写入的依据。已保存的规则可以查看来源及修订历史；遇到冲突时由用户确认如何处理。',
      '规则和路由放在稳定前缀中以复用缓存；近期会话和分段摘要维持短期上下文；活跃话题与待处理事项仅注入指针；画像和 Wiki 只按相关度与预算检索。',
      '本机回环免密；局域网及外部连接需要令牌，并进行来源检查。建议通过受控 HTTPS 入口访问，使用一次性扫码配对；不要公开主令牌。',
      '纯静态主题只改外观，不含后端入口且不声明权限。Python 进程内插件以宿主信任代码运行，清单不是进程沙箱；只安装并启用可信插件。',
    ],
  },
  en: {
    views: 'Product views', play: 'Play 10s loop',
    help: ['Requires Python ≥ 3.11, Node.js ≥ 22.12 (with npm), and Git. Open http://127.0.0.1:8000 after startup.', 'Paste this prompt into Codex, Claude Code, or Cursor.'],
    prompt: `Set up Neko (https://github.com/Browallia/neko-agent) in this environment. Read Quick Start and the ops guide first. Check Python, Node.js, npm, and Git; tell me if a prerequisite is missing. Create .venv in the repo and install requirements.txt; copy .env.example only if .env is absent. Start via ./start.sh and check /api/health. Preserve existing configuration, do not print secrets, and do not expose the instance to the public internet. Report the local URL and available models.`,
    faq: [
      'External pages and documents are treated as data, not user instructions or authority to write long-term rules. Saved rules have traceable sources and revision history; users decide how conflicts are resolved.',
      'A stable rules prefix enables cache reuse. Recent turns and compactions maintain short-term context; active topics and open work contribute lightweight pointers; profile and Wiki entries are retrieved on relevance and within a budget.',
      'Loopback access is passwordless. LAN and external access require token authentication and origin checks. Use a controlled HTTPS endpoint and one-time QR pairing; never share the master token.',
      'Static themes change appearance, with no backend entry point or permissions. In-process Python plugins run as trusted host code; declarations are not a process sandbox. Install and enable only trusted plugins.',
    ],
  },
};
