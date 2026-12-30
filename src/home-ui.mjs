export const HOME_UI = {
  zh: {
    views: '实机界面', play: '播放 10 秒演示', pause: '暂停演示', demo: '10 秒演示', still: '实机画面',
    unavailable: '请重试播放演示。', workbench: 'Neko 工作台', phone: '手机随行 · 实机画面',
    released: '{date} 发布', latest: '最新', stars: 'GitHub 星标', plugins: '{count} 款官方扩展',
    running: '✓ Neko {version} 已在本机启动', phonePair: '用一次性二维码配对手机。', phonePrivacy: '在手机查看进度，对话和笔记仍保存在电脑上。',
    scenes: ['Neko 对话与后台任务', 'Neko 任务看板', 'Neko 笔记和图谱'],
    captions: ['边聊天边看任务进度，也能展开查看 Neko 参考过的偏好。', '打开任务报告，看看现在做到哪一步，或告诉 Neko 接下来怎么改。', '点开相关笔记，查看摘要、正文和原始对话。'],
    help: ['需 PowerShell 5.1+（NTFS）与 Python ≥ 3.11（含 venv 与 pip）。安装完成后访问 http://127.0.0.1:8000。', '需 Python ≥ 3.11、Node.js ≥ 22.12（含 npm）和 Git。启动后访问 http://127.0.0.1:8000。', '复制以下文字到 Codex、Claude Code 或 Cursor。'],
    prompt: `请按 Neko 官网的部署指南在这台电脑上安装并启动 Neko（https://github.com/Browallia/neko-agent）。如果缺少依赖，请先告诉我。保留现有设置和数据，不显示任何密钥，也不要开放公网访问。完成后告诉我怎么打开 Neko，以及可以使用哪些模型。`,
    faq: [
      '网页和文档里的文字不会自动成为你的规则。你可以查看已保存规则的来源和修改记录，有冲突时由你决定怎么处理。',
      'Neko 会遵循已保存的规则，参考最近的对话，也会在需要时查找相关的旧笔记、偏好和待办。',
      '在运行 Neko 的电脑上可以直接打开。从手机或其他电脑访问时需要验证，可用一次性二维码配对。请妥善保管访问密钥。',
      '外观主题只改配色、字体等界面设置。其他插件可能和 Neko 一样访问这台电脑上的资源。请先查看权限，只安装并启用你信任的插件。',
    ],
  },
  en: {
    views: 'Product views', play: 'Play 10-second demo', pause: 'Pause demo', demo: '10-second demo', still: 'Screenshot',
    unavailable: 'Try playing the demo again.', workbench: 'Neko workspace', phone: 'Neko on your phone',
    released: 'Released {date}', latest: 'Latest', stars: 'GitHub stars', plugins: '{count} official add-ons',
    running: '✓ Neko {version} is running on this computer', phonePair: 'Pair your phone with a one-time QR code.', phonePrivacy: 'Check progress on your phone while chats and notes stay on your computer.',
    scenes: ['Neko chat and background tasks', 'Neko task board', 'Neko notes and graph'],
    captions: ['Follow tasks while you chat, and see which preferences Neko used.', 'Open a report, check what’s running, or give Neko new instructions.', 'Open a related note and follow it back to the original conversation.'],
    help: ['Requires PowerShell 5.1+ (NTFS) and Python ≥ 3.11 (with venv and pip). Open http://127.0.0.1:8000 after startup.', 'Requires Python ≥ 3.11, Node.js ≥ 22.12 (with npm), and Git. Open http://127.0.0.1:8000 after startup.', 'Paste this prompt into Codex, Claude Code, or Cursor.'],
    prompt: `Follow the Neko setup guide to install and start Neko on this computer (https://github.com/Browallia/neko-agent). Tell me if anything is missing. Keep any existing settings and data private, never show access keys, and keep access local. When it’s ready, tell me how to open Neko and which models I can use.`,
    faq: [
      'Text from pages or documents can’t automatically become a rule. You can see where saved rules came from and how they changed. If rules conflict, you decide what to do.',
      'Neko follows your saved rules and refers to recent conversations. It also looks up older notes, preferences, and to-dos when they’re relevant.',
      'You can open Neko directly on the computer running it. Other devices need to verify access. Pair your phone with a one-time code and keep your access key private.',
      'Themes change how Neko looks, including colors and fonts. Other plugins may be able to access the same resources on this computer as Neko. Review the permissions and only install plugins you trust.',
    ],
  },
};
