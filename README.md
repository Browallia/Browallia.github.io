# Neko 官网 / 喵喵当铺 · Neko website / Neko Bazaar

`/` 是 Neko 技术主页，`/plugins/` 是官方插件目录。基于拍板的 v3 中英双语视觉和文案；目录版本、作者、权限、哈希来自发布文件，不使用预览图里的模拟下载量或在线状态。两页都是已提交的静态 HTML，浏览器不需要构建产物服务器、框架、CDN、外部字体或包管理器。可选远程目录刷新失败时仍可完整浏览和搜索。

## 本地预览 / Preview

```sh
python3 -m http.server 8703 --bind 127.0.0.1
```

- 首页：<http://127.0.0.1:8703/>；当铺：<http://127.0.0.1:8703/plugins/>。
- 指定语言：`?lang=zh` 或 `?lang=en`。优先级是 URL → 同源 `localStorage` → 浏览器首选语言（`zh*` 为中文，其余英文）。可直接打开两个 HTML 文件；跨页偏好、剪贴板权限与刷新建议在 HTTP 下验证，因为 `file:` 的存储及权限行为依浏览器而异。
- “我的 Neko”只保存地址和可选设备名，不探测在线，不读取凭证，不把地址发送给目录服务。导入按钮只接受 `http(s)` 地址，执行顶层导航，不由官网安装插件。
- 深链契约为 `<base>/#plugins/import?source=official&id=<plugin_id>`。当前核对的 Neko 源码（`e5dcae6`）尚未处理此导入路由；需目标 Neko 版本支持，才能弹出确认流程。当前版本请使用“安装口令与指引”：复制官方 `registry.json` 地址，在 Neko 插件市场安装指定 ID；也可克隆官方仓按本机文件夹安装。不提供未经验证的插件 CLI 命令。

## 编辑与同步 / Editing & catalog sync

| 路径 | 用途 |
| --- | --- |
| `index.html`, `plugins/index.html` | 已渲染的两页 HTML；英文为无脚本默认版本，中文在同文件惰性模板中 |
| `src/` | 双语文案、页面模板、SEO 与静态渲染输入 |
| `styles/`, `js/` | v3 样式、移动端布局、独立浏览器交互（无运行时框架） |
| `assets/` | 6 条双语实机演示（WebM 与 MP4）、6 张 WebP 封面、首页中英文 JPEG 分享图、原版 logo 和用于页面与 favicon 的 64px 缩图 |
| `data/catalog-copy.json` | 既有插件的卡片图标、双语标签和排列顺序 |
| `data/catalog-snapshot.json` | 上游目录快照，附带与官方清单、registry 和归档包核对后的展示信息 |
| `scripts/`, `tests/` | 无依赖生成/校验脚本、Playwright 本地回归 |

从本站仓库根目录执行（Node.js 22+、`tar`，不写入上游仓库）：

```sh
node scripts/sync-catalog.mjs ../neko-plugins
node scripts/build.mjs
node scripts/build.mjs --check
```

`scripts/sync-catalog.mjs` 要求 `catalog.json`、`plugins/*/plugin.json` 与 `registry.json` 一一对应，按当前版本读取 `dist/` 的真实归档，校验 SHA-256 并核对归档内部 `plugin.json`。版本或清单不一致时直接失败，不覆盖上一次快照。更新插件时先在上游完成打包，再同步本站；新增插件默认使用通用图标和目录中的分类名称。提交快照及两个重生成的 HTML。仅调整站点文案时直接执行 `node scripts/build.mjs`。

当铺将快照内联到 HTML，首屏不等待 JSON 请求。后台最多等待 3.5 秒读取 `https://raw.githubusercontent.com/Browallia/neko-plugins/main/catalog.json`，无凭证、不带 Referrer。快照与远程响应均使用官方 `catalog.json` 1.0 格式，包含 `i18n["zh-CN"]` 和 `i18n.en`、字符串分类、双语权限摘要及官方归档绝对地址。无效响应沿用快照。版本与 SHA-256 同时匹配时才沿用快照中已校验的运行类型和许可证。省略条目不删除内置插件，`downloads` 只有正整数才显示。页面不下载归档或重新计算其哈希；远端版本显示的是远程目录**声明**的指纹，由 Neko 在安装时核对。

## 官网演示录制 / Recording demos

从官网仓库根目录运行，准备已构建的 Neko `frontend/dist`、Playwright 及 Chromium，以及带 VP9 和 H.264 编码器的 FFmpeg：

```sh
NEKO_DIST=../neko-agent/frontend/dist \
PLAYWRIGHT_PATH=../neko-agent/frontend/node_modules/playwright \
FFMPEG="$(python3 -c 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())')" \
node scripts/record-demos.mjs
```

也可将 `FFMPEG` 指向系统编码器。脚本通过 Playwright 路由提供静态前端和 [双语虚构数据](scripts/demo-fixtures.mjs)，所有录制请求都在浏览器上下文内处理。可设置 `DEMO_ONLY=subtask-board-zh` 单独复录一条。输出为 1280×720、30 fps、10 秒、无音轨的两种编码。

## 回归与上线 / Verification & deployment

保持预览服务器运行，另开终端：

```sh
# 可使用已安装的 Playwright：PLAYWRIGHT_PATH=/path/to/node_modules/playwright
# 或仅在本地安装浏览器测试依赖（不会部署）：
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/browser.mjs
DEMO_SCREENSHOTS=/tmp/neko-demo-videos-check node tests/demo-videos.mjs
```

视频回归使用 `FFMPEG`（默认 `ffmpeg`），可设置 `TEST_WEBKIT=1` 在具备视频解码器的 WebKit 环境中追加移动端检查。

`SITE_URL` 可指定其他本地预览端口；`UPSTREAM_CATALOG` 可指定真实上游目录文件（默认使用同协议的内置快照）；`SCREENSHOTS_DIR` 可选，用来保存桌面与移动端验收截图。测试拦截目录网络请求以覆盖失败及延迟成功两条路径，并用本地 fixture 验证顶层导航，不对外探测或安装。GitHub Pages 工作流只打包站点文件，不发布维护脚本和测试。

上线前：

1. 评审两页的中英文、移动端与真实插件清单；在拟支持的 Neko 版本中联测导入确认，或保持手动安装指引为现有版本的主路径。
2. 如需远端刷新，先在官方插件仓发布 `catalog.json` 并检查响应与跨域读取；未发布不影响内置目录。
3. 用户批准后再创建同名 GitHub Pages 仓库，Pages Source 选 **GitHub Actions**，之后推送 `main`。部署后在 `https://browallia.github.io/` 复查链接与手机浏览器。当前工作仅限本地。
