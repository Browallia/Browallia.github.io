# Neko 官网 / 喵喵当铺 · Neko website / Neko Bazaar

`/` 是 Neko 技术主页，`/plugins/` 是官方插件目录。基于拍板的 v3 中英双语视觉和文案；目录版本、作者、权限、哈希来自发布文件，不使用预览图里的模拟下载量或在线状态。首页与当铺的中英文版本都预生成静态 HTML，浏览器不需要构建产物服务器、框架、CDN、外部字体或包管理器。可选远程目录刷新失败时仍可完整浏览和搜索。

## 本地预览 / Preview

```sh
python3 -m http.server 8703 --bind 127.0.0.1
```

- 首页：<http://127.0.0.1:8703/>；当铺：<http://127.0.0.1:8703/plugins/>。
- 中文分享地址为 `/zh.html` 和 `/plugins/zh.html`，英文为 `/` 和 `/plugins/`。浏览器语言优先级为 `?lang=zh/en` → 中文静态地址 → 已保存偏好 → 浏览器首选语言。可直接打开 HTML 文件，跨页偏好、剪贴板和实时数据建议用 HTTP 验证。
- “我的 Neko”只保存地址和可选设备名，不探测在线，不读取凭证，不把地址发送给目录服务。导入按钮只接受 `http(s)` 地址，执行顶层导航，不由官网安装插件。
- 导入链接格式为 `<base>/#plugins/import?source=official&id=<plugin_id>`。已与 Neko `ae5af08` 的插件页路由及导入解析核对：参数都在 `#` 后面，打开时先显示确认窗口，用户确认后才安装。没有看到确认窗口时，可通过“查看手动安装步骤”在 Neko 插件市场选择插件。

## 编辑与同步 / Editing & catalog sync

| 路径 | 用途 |
| --- | --- |
| `index.html`, `zh.html`, `plugins/{index,zh}.html` | 两页的中英文静态入口，各自有对应的分享图 |
| `src/` | 双语文案、页面模板、SEO 与静态渲染输入 |
| `styles/`, `js/` | v3 样式、移动端布局、独立浏览器交互（无运行时框架） |
| `assets/` | 6 条实机演示（各含 WebM 和 MP4）、8 张 WebP 截图、4 张分享图和原品牌图 |
| `data/site-meta.json` | 版本、发布日期、发布链接、星标数和已验证插件数的静态值 |
| `data/catalog-copy.json` | 已知插件的双语卡片文案、市场名称、图标和排列顺序 |
| `data/catalog-snapshot.json` | 上游目录快照，附带与官方清单、registry 和归档包核对后的展示信息 |
| `scripts/`, `tests/` | 无依赖生成/校验脚本、Playwright 本地回归 |

从本站仓库根目录执行（Node.js 22+、`tar`，不写入上游仓库）：

```sh
node scripts/sync-catalog.mjs ../neko-plugins
GITHUB_TOKEN="$(gh auth token)" node scripts/sync-meta.mjs
node scripts/build.mjs
node scripts/build.mjs --check
node tests/catalog.mjs
```

`scripts/sync-catalog.mjs` 要求 `catalog.json`、`plugins/*/plugin.json` 与 `registry.json` 一一对应，按当前版本读取 `dist/` 的真实归档，校验 SHA-256 并核对归档内部 `plugin.json`。版本或清单不一致时直接失败，不覆盖上一次快照。更新插件时先在上游完成打包，再同步本站；新增插件默认使用通用图标和目录中的分类名称。提交两个 JSON 和四份重新生成的 HTML。仅调整站点文案时直接执行 `node scripts/build.mjs`。

首页和当铺将静态值内联到 HTML。浏览器在后台以 3.5 秒超时刷新 GitHub 版本、星标和 `https://raw.githubusercontent.com/Browallia/neko-plugins/main/catalog.json`。同源使用 15 分钟缓存，遇 GitHub 限流时暂缓请求。两页共用插件目录请求和缓存。快照与远程响应均使用官方 `catalog.json` 1.0 格式，包含 `i18n["zh-CN"]` 和 `i18n.en`、字符串分类、双语权限摘要及官方归档绝对地址。无效响应沿用快照。版本与 SHA-256 同时匹配时才沿用快照中已校验的运行类型和许可证。省略条目不删除内置插件，`downloads` 只有正整数才显示。页面不下载归档或重新计算其哈希；远端版本显示的是远程目录**声明**的指纹，由 Neko 在安装时核对。

GitHub Actions 每 6 小时巡检，也接收上游发来的 `repository_dispatch`（`neko-release` 或 `neko-plugins-updated`）。同步脚本先校验插件归档，再更新静态数据和生成页面。数据变化时提交并复用 Pages 工作流部署该提交。即时通知需要上游仓库配置对本站的 `repository_dispatch`，定时巡检可独立执行。

## 官网演示录制 / Recording demos

在 Linux 上准备 Neko 源码（含本地 `v1.8.2` 标签、已安装的 `frontend/node_modules` 和 Python 依赖）、Chromium、Playwright、Bubblewrap，以及带 WebP、VP9 和 H.264 编码器的 FFmpeg。建议安装 Noto Sans CJK SC 以还原中文字体。

```sh
NEKO_SOURCE=/path/to/neko-agent scripts/capture-media.sh all
```

脚本在官网工作树下解包并构建 Neko 标签，屏蔽真实数据目录和外网，用临时 `PERSONAL_AGENT_HOME` 启动本地服务。每种语言经真实设置接口切换，素材调用的对话、任务和笔记来自维护在仓库中的[双语虚构数据](scripts/demo-fixtures.mjs)。输出为 1280×720 桌面图、390×780 双倍像素手机图、1200×630 分享图，以及 10 秒无声演示。可指定 `shots` 或 `videos`，也可用 `DEMO_ONLY=pipeline-board-zh` 单独复录一条。工具路径可通过 `NEKO_PYTHON`、`PLAYWRIGHT_PATH`、`PLAYWRIGHT_BROWSERS_PATH` 或 `FFMPEG` 覆盖。

## 回归与上线 / Verification & deployment

保持预览服务器运行，另开终端：

```sh
# 可使用已安装的 Playwright：PLAYWRIGHT_PATH=/path/to/node_modules/playwright
# 或仅在本地安装浏览器测试依赖（不会部署）：
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/browser.mjs
node tests/live-meta.mjs
node tests/demo-videos.mjs
```

视频回归使用 `FFMPEG`（默认 `ffmpeg`）。

`SITE_URL` 可指定其他本地预览端口；`UPSTREAM_CATALOG` 可指定真实上游目录文件（默认使用同协议的内置快照）；`SCREENSHOTS_DIR` 可选，用来保存桌面与移动端验收截图。测试拦截目录网络请求以覆盖失败及延迟成功两条路径，并用本地 fixture 验证顶层导航，不对外探测或安装。GitHub Pages 工作流只打包站点文件，不发布维护脚本和测试。

上线前：

1. 评审两页的中英文、移动端与真实插件清单；在拟支持的 Neko 版本中联测导入确认，或保持手动安装指引为现有版本的主路径。
2. 如需远端刷新，先在官方插件仓发布 `catalog.json` 并检查响应与跨域读取；未发布不影响内置目录。
3. 用户批准后再创建同名 GitHub Pages 仓库，Pages Source 选 **GitHub Actions**，之后推送 `main`。部署后在 `https://browallia.github.io/` 复查链接与手机浏览器。当前工作仅限本地。
