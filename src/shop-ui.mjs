import { COPY } from './copy.mjs';

const zh = {
  title: '喵喵当铺 · Neko', empty: '没有匹配的插件。试试其他关键词或分类。', choose: '选择插件查看详情。', filterLabel: '插件分类',
  devices: '我的 Neko', unset: '未配置', configured: '已配置', configure: '配置我的 Neko', primary: '一键导入到我的 Neko', secondary: '安装口令与指引',
  metadata: '软件包元信息与指纹', runtime: '运行类型', license: '许可证', archive: '查看分发包', close: '关闭',
  localPerm: '声明式权限与校验（SHA-256 快照已校验）', remotePerm: '声明式权限与指纹（来自远程目录）',
  sample: '示例数据', noPermissions: '无声明权限', none: '无声明权限 · 纯静态扩展', groups: ['网络与入口', '存储与宿主信息', '插件凭证', '事件、模型与宿主能力'],
  deviceHint: '地址只保存在当前浏览器，不会发送到目录服务。配置不代表已验证在线。', deviceUrl: 'Neko 地址', deviceName: '设备名称（可选）',
  save: '保存并选用', clear: '清空地址', remove: '移除', noDevices: '尚未保存地址。', deviceList: '已保存地址', active: '使用中',
  badUrl: '请输入完整的 HTTP 或 HTTPS 地址，不含凭证、查询或片段。',
  howTitle: '手动安装', howIntro: '在 Neko 中打开「插件 → 插件市场」，搜索下方插件 ID 后核对权限与指纹，再安装。也可在外部来源中粘贴官方插件源地址。',
  howSource: '官方插件源地址', howId: '插件 ID', copySource: '一键复制安装口令', copyId: '复制 ID',
  howTerminal: '如从源码安装，可在终端克隆官方仓库，再在 Neko 的本机文件夹安装中填写该插件目录的绝对路径：',
  folder: '插件目录', compatibility: '需目标 Neko 支持官网导入深链；不支持时用下方指引安装。',
  trust: 'Python 进程内插件以宿主信任代码运行；只安装并启用可信插件。',
};
const en = {
  title: 'Neko Bazaar · Neko', empty: 'No matching plugins. Try another term or category.', choose: 'Select a plugin to inspect it.', filterLabel: 'Plugin categories',
  devices: 'My Neko', unset: 'Not configured', configured: 'Configured', configure: 'Configure My Neko', primary: 'Import into My Neko', secondary: 'Install reference & instructions',
  metadata: 'Package metadata & checksum', runtime: 'Runtime', license: 'License', archive: 'View package', close: 'Close',
  localPerm: 'Declared permissions (bundled SHA-256 checked)', remotePerm: 'Declared permissions & checksum (remote catalog)',
  sample: 'Sample data', noPermissions: 'No declared permissions', none: 'No declared permissions · Static extension', groups: ['Network & ingress', 'Storage & host info', 'Plugin credentials', 'Events, models & host capabilities'],
  deviceHint: 'Addresses stay in this browser and are not sent to the catalog service. Saving an address does not check availability.', deviceUrl: 'Neko URL', deviceName: 'Device name (optional)',
  save: 'Save & use', clear: 'Clear addresses', remove: 'Remove', noDevices: 'No saved addresses.', deviceList: 'Saved addresses', active: 'In use',
  badUrl: 'Enter a full HTTP or HTTPS URL without credentials, query, or fragment.',
  howTitle: 'Install manually', howIntro: 'Open Plugins → Marketplace in Neko. Search for the plugin ID below, check the permissions and checksum, and install. You can also paste the official registry URL as an external source.',
  howSource: 'Official registry URL', howId: 'Plugin ID', copySource: 'Copy install reference', copyId: 'Copy ID',
  howTerminal: 'To install from source, clone the official repository in a terminal, then enter the absolute path to the plugin directory in Neko’s local folder installer:',
  folder: 'Plugin folder', compatibility: 'Requires deep-link support in the target Neko. For older versions, install manually below.',
  trust: 'In-process Python plugins run as trusted host code. Install and enable only plugins you trust.',
};
export const SHOP_UI = Object.fromEntries(Object.entries({ zh, en }).map(([lang, ui]) => [lang, {
  ...ui, ...COPY[lang].shop.inspector, install: COPY[lang].shop.importBtn,
}]));
