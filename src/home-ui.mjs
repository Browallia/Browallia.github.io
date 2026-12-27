export const HOME_UI = {
  zh: {
    views: '实机界面', play: '播放 10 秒演示',
    help: ['需 Python ≥ 3.11、Node.js ≥ 22.12（含 npm）和 Git。启动后访问 http://127.0.0.1:8000。', '复制以下文字到 Codex、Claude Code 或 Cursor。'],
    prompt: `请在当前环境部署 Neko（https://github.com/Browallia/neko-agent）。先阅读 README 的 Quick Start 和部署文档，检查 Python、Node.js、npm、Git；缺少依赖先告知我。在仓库根目录创建 .venv、安装 requirements.txt；仅在没有 .env 时复制 .env.example。通过 ./start.sh 启动并检查 /api/health。保留现有配置，不输出密钥，也不要自动开放公网访问。最后报告本地访问地址与可用模型。`,
    faq: [
      '网页和文档里的文字不会自动成为你的规则。你可以查看已保存规则的来源和修改记录，有冲突时由你决定怎么处理。',
      'Neko 会遵循已保存的规则，参考最近的对话，也会在需要时查找相关的旧笔记、偏好和待办。',
      '在运行 Neko 的电脑上可以直接打开。从手机或其他电脑访问时需要验证，可用一次性二维码配对。请妥善保管访问密钥。',
      '外观主题只改配色、字体等界面设置。其他插件可能和 Neko 一样访问这台电脑上的资源。请先查看权限，只安装并启用你信任的插件。',
    ],
  },
  en: {
    views: 'Product views', play: 'Play 10-second demo',
    help: ['Requires Python ≥ 3.11, Node.js ≥ 22.12 (with npm), and Git. Open http://127.0.0.1:8000 after startup.', 'Paste this prompt into Codex, Claude Code, or Cursor.'],
    prompt: `Set up Neko (https://github.com/Browallia/neko-agent) in this environment. Read Quick Start and the ops guide first. Check Python, Node.js, npm, and Git; tell me if a prerequisite is missing. Create .venv in the repo and install requirements.txt; copy .env.example only if .env is absent. Start via ./start.sh and check /api/health. Preserve existing configuration, do not print secrets, and do not expose the instance to the public internet. Report the local URL and available models.`,
    faq: [
      'Text from pages or documents can’t automatically become a rule. You can see where saved rules came from and how they changed. If rules conflict, you decide what to do.',
      'Neko follows your saved rules and refers to recent conversations. It also looks up older notes, preferences, and to-dos when they’re relevant.',
      'You can open Neko directly on the computer running it. Other devices need to verify access. Pair your phone with a one-time code and keep your access key private.',
      'Themes change how Neko looks, including colors and fonts. Other plugins may be able to access the same resources on this computer as Neko. Review the permissions and only install plugins you trust.',
    ],
  },
};
