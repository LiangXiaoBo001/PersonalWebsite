# AI 修改记录

记录每次借助 AI 对本项目的修改，供后续接手人或 AI 查阅。

## 2026-12-13：Clerk 升级到 Core 3，恢复登录

背景：登录弹窗报「Clerk 版本已过时，无法登录」，服务端强制要求升级 SDK。登录按钮此前被禁用，一并解除。

- `package.json` / `package-lock.json`：next 14.2.13 → 15.5.29、@clerk/nextjs 6.5.0 → 7.15.0、@clerk/themes 2.1.45 → 2.4.57、eslint-config-next 同步到 15.5.29；React 18 保持在官方 peer 范围内，未升级。
- `components/SignIn.jsx`：登录按钮去掉 `disabled` 和禁用样式（恢复可点击）；按 Core 3 规范把 `SignedIn` / `SignedOut` 改为 `Show when="signed-in"` / `Show when="signed-out"`。
- `app/blog/[slug]/page.js`：Next 15 要求，`params` 改为 `await params`。
- `next.config.mjs`：新增 `transpilePackages: ["next-mdx-remote"]`，修复 Next 15 下 MDX 渲染的 React 版本冲突（官方推荐配置）。

验证：`npm run build` 通过，11 个页面全部生成。改动需重启 dev server 才生效。
