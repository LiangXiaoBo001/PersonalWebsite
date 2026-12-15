# AI 修改记录

记录每次借助 AI 对本项目的修改，供后续接手人或 AI 查阅。

## 2026-12-13：Clerk 升级到 Core 3，恢复登录

背景：登录弹窗报「Clerk 版本已过时，无法登录」，服务端强制要求升级 SDK。登录按钮此前被禁用，一并解除。

- `package.json` / `package-lock.json`：next 14.2.13 → 15.5.29、@clerk/nextjs 6.5.0 → 7.15.0、@clerk/themes 2.1.45 → 2.4.57、eslint-config-next 同步到 15.5.29；React 18 保持在官方 peer 范围内，未升级。
- `components/SignIn.jsx`：登录按钮去掉 `disabled` 和禁用样式（恢复可点击）；按 Core 3 规范把 `SignedIn` / `SignedOut` 改为 `Show when="signed-in"` / `Show when="signed-out"`。
- `app/blog/[slug]/page.js`：Next 15 要求，`params` 改为 `await params`。
- `next.config.mjs`：新增 `transpilePackages: ["next-mdx-remote"]`，修复 Next 15 下 MDX 渲染的 React 版本冲突（官方推荐配置）。

验证：`npm run build` 通过，11 个页面全部生成。改动需重启 dev server 才生效。

## 2026-12-14：新增访问统计与管理后台

背景：记录每次页面访问的时间、IP、归属地，并提供仅管理员可见的列表页；机器人访问也记录，仅用 `isBot` 标记不丢弃。

- `prisma/schema.prisma`：新增 `Visit` 模型（ip、country、province、city、isp、path、ua、referer、isBot、createdAt），`createdAt` 加索引；已对线上库执行 `prisma db push`。
- `middleware.js`：组合 `clerkMiddleware()` 与打点逻辑，用 `event.waitUntil` 后台请求 `/api/track`，跳过接口、静态资源、`/admin` 和预取请求。
- `app/api/track/route.js`：新增记录接口，Node runtime；校验内部调用（`TRACK_KEY` 或本机 Host）、`isBot` 按 UA 关键字标记、解析归属地后写入 `Visit`。
- `lib/geoip.js`：新增 ip2region 离线解析，仅加载 IPv4 数据，内网 IP 直接跳过。
- `app/admin/layout.js`、`app/admin/visits/page.js`：新增后台路由并强制动态渲染；服务端校验 `ADMIN_USER_ID`，不匹配返回 404；页面含总数/真人/机器人统计、类型筛选与分页（50 条/页）。
- `components/Header.jsx`：`useUser()` 比对 `NEXT_PUBLIC_ADMIN_USER_ID`，仅管理员显示「后台」入口。
- `public/robots.txt`：新增，禁止收录 `/admin`。
- `next.config.mjs`：新增 `serverExternalPackages: ["ip2region"]`。
- `package.json` / `package-lock.json`：新增 `ip2region`（内置离线库，Node ≥ 22.12）。

验证：`npm run build` 通过；`/api/track` 与 `/admin/visits` 为动态路由；`/admin/visits` 在未配置 `ADMIN_USER_ID` 时按预期返回 404。

注意：服务器 `.env` 需配置 `ADMIN_USER_ID` 与 `NEXT_PUBLIC_ADMIN_USER_ID`（后者是构建时注入，必须在 `npm run build` 前写好），然后重新构建并 `pm2 restart personal-website`。

## 2026-12-14：服务器配置（HTTPS 与 nginx 限流，不在仓库内）

背景：站点此前只有 HTTP，Clerk 的 Secure Cookie 无法写入，登录时与 `accounts.dev` 反复跳转导致打不开。

- HTTPS：`certbot --nginx -d liangxiaobo.cn -d www.liangxiaobo.cn` 签发 Let's Encrypt 证书，自动启用 443 并生成 80 → 443 跳转；腾讯云安全组放行 TCP:443。
- nginx 限流：新增 `/etc/nginx/conf.d/ratelimit.conf`，单 IP 每分钟 100 次页面请求、20 次突发，超限返回 429。
- 站点配置：`/_next/static/` 单独 location 不限流，仅 `location /` 应用 `limit_req` 与 `limit_conn`。
- 变更备份：`/root/nginx.conf.bak.2026-12-14-131628`、`/root/liangxiaobo.cn.bak.2026-12-14-131628`。

验证：`nginx -t` 通过并 reload；本机压测 130 次请求得到 23 次 200、107 次 429；外部正常访问首页与博客均为 200。

## 2026-12-14：访问记录 180 天清理

背景：访问日志会持续增长，需要自动删除 180 天前的记录，避免数据库无限膨胀。

- `scripts/prune-visits.mjs`：新增清理脚本，保留 180 天，超期记录物理删除。
- 删除方式：使用 `$executeRaw` 原生 SQL，避免依赖服务器上的 Prisma Client 是否已重新生成。
- 定时任务：服务器 crontab 每天 04:00 执行，日志追加到 `/home/ubuntu/prune-visits.log`。
- 验证：手动执行输出「删除 0 条 180 天前的访问记录」，脚本与定时任务均正常。

注意：脚本依赖 `Visit` 表已存在；定时任务可在应用重新部署前独立运行。

## 2026-12-14：服务器改用自建 PostgreSQL 并部署访问统计

背景：Supabase 位于东京，访问统计写库延迟高；改为在腾讯云服务器本地运行 PostgreSQL，并完成访问统计功能上线。

- 数据库：服务器安装 PostgreSQL 14，创建用户与数据库 `liangxiaobo`，仅监听 `127.0.0.1`。
- 连接配置：`.env` 的 `DATABASE_URL`、`DIRECT_URL` 指向本地库；补充 `ADMIN_USER_ID`、`NEXT_PUBLIC_ADMIN_USER_ID`。
- 建表：执行 `npx prisma db push`，生成 `Message` 与 `Visit` 两张表。
- 部署：`npm install`（生成含 Visit 的 Prisma Client）、`npm run build`、`pm2 restart personal-website`。
- 验证：页面访问正常；`Visit` 成功写入并解析出「中国 · 云南省 · 昆明市 · 电信」；未登录访问 `/admin/visits` 返回 404；清理脚本输出「删除 0 条」。
- 数据：按用户要求未迁移旧数据，原 Supabase 中的留言不再保留。

注意：本地开发已改用 Docker 容器 `pg-local`（`postgres:16`，端口 5432，重启策略 `no`，需手动 `docker start pg-local`）；服务器数据库为系统自带 PostgreSQL。日志中出现的 `Failed to find Server Action` 多为扫描器或旧页面请求产生，不影响正常功能。

## 2026-12-14：留言墙免登录改造

背景：Clerk 认证依赖海外域名，大陆访客登录体验差；留言改为免登录提交，用服务端校验与每日限流控制刷屏。

- 数据模型：`Message` 的 `userId`、`userImg` 改为可空，新增 `ip` 字段与 `@@index([ip, createdAt])` 索引。
- 匿名展示：未登录留言头像统一渲染「匿」字圆形头像，昵称可选，留空时由 `lib/nickname.js` 生成「修饰词 + 的 + 主体词」随机网名。
- 登录展示：登录用户不显示昵称输入框，直接使用 Clerk 姓名与真实头像，服务端忽略前端传入昵称。
- 服务端校验：内容去空白后 1–500 字、昵称不超过 20 字、过滤控制字符，全部在 `app/actions.js` 内完成。
- 限流：单 IP 每天 50 条、全站每天 1000 条，按北京时间 00:00 切日，超限返回提示文案。
- 页面改动：`/message` 所有访客可见表单；`Messages.jsx` 按 `userImg` 是否存在渲染真实头像或「匿」字头像。
- 验证：本地 `prisma db push` 与 `next build` 均通过，路由 `/message` 重新构建成功。

## 2026-12-14：全站界面文案中文化

背景：界面文案为英文、内容为中文，两者割裂；按用户要求统一为中文单语，暂不引入 i18n 框架。

- 根布局：`app/layout.js` 的 `html lang` 改为 `zh-CN`。
- 导航：`Navbar.jsx` 菜单改为首页/博客/项目/留言，`MobileMenu.jsx` 按当前路由显示中文名称。
- 页脚：`Footer.jsx` 改为「保留所有权利」「用心制作，配一块 🍰」。
- 留言页：标题与副标题改中文，输入占位符改为「留下想说的话…」，按钮改为「发送」，toast 改为「留言已发送」「留言发送失败，请稍后重试」。
- 相对时间：`Messages.jsx` 引入 `date-fns/locale` 的 `zhCN`，显示「x 小时前」。
- 列表页：`RecentUpdate.jsx` 标题改为「最近更新」，博客页与项目页标题改为「博客」「项目」。
- 可访问性：全站图片 `alt` 改为中文（博客封面图、项目图标、用户头像、头像）。
- 博客详情：返回按钮文案改为「返回」。
- 验证：本地 `next build` 通过。
- 首页补充：Hero 标题改为「你好，我是梁小波」，自我介绍改为中文，标签改为 `#梁小波 #全栈开发 #AI 工程`；`BasicInfo` 的 About Me 改为「关于我」、位置改为「现居：中国 · 昆明」；`SkillsBar` 的 Tech Stack 改为「技术栈」。
- 未处理：Clerk 登录弹窗、用户菜单等第三方组件自带英文；博客 slug、MDX 内容与文件名保持原样。



## 2026-12-15：技术栈图标更新与 README 重写

背景：首页技术栈仍是模板默认内容，且 README 与项目现状（自建 PostgreSQL、腾讯云部署等）不符。

- `public/icons/`：新增 7 个官方 SVG 图标组件（取自 simple-icons，品牌色）：`PythonIcon`、`SpringBootIcon`、`RabbitMQIcon`、`DockerIcon`、`TypeScriptIcon`、`VueIcon`、`ShadcnIcon`。
- `components/SkillsBar.jsx`：改为两行各 8 个图标（Spring Cloud 复用 `SpringIcon`），移除 HTML/CSS 图标但保留空占位不改变其他图标位置；图标外包 `group` 容器，悬停时上方淡入显示技术名称。
- 新增博客：在 `content/blog/` 新增 `.mdx` 文件；项目数据仍在 `lib/project.js` 的 `PROJECTS` 数组中维护。
- `public/docs/README_CN.md`、`README.md`：按真实情况重写——技术栈改为 Next.js 15 + 自建 PostgreSQL + Prisma + Clerk + MDX + 腾讯云 Nginx/PM2；移除 Sanity/Supabase/Vercel/Spotify 等已不适用说明；补充功能说明、添加内容方法、部署流程与基于 zephyrlin.me (MIT) 的开源署名。
- 验证：本地 `npm run build` 通过（需先停掉 `next dev` 再构建，清理 `.next` 后构建成功）。
