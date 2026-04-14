# basex

基于 **Vite 7**、**React 19** 与 **TypeScript** 的纯前端 **Base 编解码** 小应用：在浏览器中完成 **Base64**（含 URL 安全与 padding 变种）、**Base32**（RFC / hex 字母表 / Crockford 等）、**Base58**（含 XRP、Monero、Flickr、Base58Check + SHA-256）以及 **十六进制（Hex / Base16）**。

数据仅在本地处理；编解码实现主要依赖 [@scure/base](https://github.com/paulmillr/scure-base)，Base58Check 使用 [@noble/hashes](https://github.com/paulmillr/noble-hashes) 的 SHA-256。

## 功能概览

| 能力 | 说明 |
|------|------|
| 路由与默认页 | 首页 `/` 为 **Base64**；`/base58`、`/base64`、`/base32`、`/hex` 对应各工具；顶栏导航切换。 |
| 输入方式 | **UTF-8 文本**、**十六进制字节**、**小文件**（单文件 ≤ 2MB）。 |
| 解码输出 | 可选 **UTF-8 文本** 或 **十六进制**。 |
| 工具栏 | **编码 / 解码 / 清空**；**交换** 输入与结果区。 |
| 编码历史 | 各工具独立列表（成功编码/解码记录），选项摘要 + 结果，长文可展开，单条复制、**清空全部**；存于 `localStorage`（键前缀 `basex:codecHistory:v1:`）。 |
| 国际化 | 支持 en / es / fr / de / pt / ja / zh；首次访问按**浏览器语言**匹配，否则英语；顶栏手动切换（无「自动」项）。 |
| 主题 | 固定浅色界面，无亮/暗切换。 |
| PWA | [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)：`build` 产出 `manifest.webmanifest`、`sw.js`、Workbox 与 `registerSW.js`（`autoUpdate`）。图标用 `public/tauri.svg`；SPA 用 `navigateFallback` 回退 `index.html`。`workbox.mode` 为 `development`（跳过 SW 内 Terser）以兼容受限构建环境；若需更小 SW 可改为 `production` 并验证构建。 |

## 开发

```bash
npm install
npm run dev
```

默认开发服务器见 `vite.config.ts`（端口 **1420**，`strictPort: true）。PWA 在开发模式下默认关闭（`devOptions.enabled: false`），以普通 SPA 方式调试即可。

## 构建与预览

```bash
npm run build
npm run preview
```

产物在 `dist/`，含注入的 `manifest.webmanifest`、Service Worker 注册脚本与预缓存配置。

## SEO 与部署

- 静态元信息在根目录 [`index.html`](index.html)：`title`、`description`、`keywords`、`robots`、`theme-color`、`author`、`application-name`、Open Graph（`og:*`）、Twitter Card、`apple-mobile-web-app-*` 等；运行时 `document.documentElement.lang`、`document.title` 与 `meta[name="description"]` 仍由应用按语言与路由更新。
- **请勿**使用 `href="/"` 的 `canonical` 链接：Vite 在构建 HTML 时会把它当作资源解析，可能报错。若需要 canonical，请在确定公网域名后使用**绝对 URL**，例如 `<link rel="canonical" href="https://your.domain/" />`，并可同样补全 `meta property="og:url"`。

项目包含 **Wrangler** 脚本（如 `npm run deploy`、`npm run start`），可按需对接 **Cloudflare Workers / Pages** 或其它静态托管；部署时务必使用 **HTTPS**，否则 Service Worker 与 PWA 安装可能受限。
