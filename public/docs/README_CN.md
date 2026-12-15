<h1 align="center">梁小波个人网站</h1>

<p align="center">一个适合开发者的个人网站（<a href="https://liangxiaobo.cn">liangxiaobo.cn</a>）</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-orange"/>
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen"/>
  <img src="https://img.shields.io/badge/Powered%20by-Next.js-blue"/>
</p>

![home page picture](../images/home.png)

## ✨ 功能

- **首页**：个人介绍、最近更新（最新 3 篇博客）、技术栈图标（悬停显示名称）
- **博客**：文章以 MDX 文件形式存放在 `content/blog/`，文件名即访问地址 `/blog/<文件名>`，按 `publishedAt` 倒序展示
- **项目**：项目列表展示（数据目前写在 `lib/project.js` 的 `PROJECTS` 数组中）
- **留言墙**（`/message`）：支持免登录匿名留言（留空昵称自动生成随机网名）和 Clerk 登录用户留言；服务端校验内容长度与控制字符，按单 IP 每日 50 条、全站每日 1000 条限流
- **访问统计**（`/admin/visits`）：middleware 上报页面访问，记录 IP、归属地、UA、来源等并标记机器人；仅管理员（`ADMIN_USER_ID`）可访问；`scripts/prune-visits.mjs` 用于清理 180 天前的访问记录
- 全站中文界面

## ⚙️ 技术栈

- 框架：**React 18 + Next.js 15（App Router）**
- 样式：**Tailwind CSS** + **Shadcn UI**
- 动画：**Framer Motion**
- 数据库：**PostgreSQL**（自建）
- ORM：**Prisma**
- 认证：**Clerk**
- 内容：博客使用 **MDX**（`next-mdx-remote` + `gray-matter`）
- 部署：**腾讯云服务器（Ubuntu）+ Nginx + PM2**，HTTPS 由 Let's Encrypt 签发

> 说明：`package.json` 中仍保留 `@upstash/redis`、`next-sanity` 依赖及 `lib/sanity.js`，`lib/spotify.js` 也还在，但目前均未接入/未启用，无需配置对应环境变量。

## 💡 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) 22.12 或更高版本（`ip2region` 依赖需要，实测 v22.21.1）
- PostgreSQL 数据库

### 克隆仓库

```bash
git clone https://github.com/LiangXiaoBo001/PersonalWebsite.git
cd PersonalWebsite
```

### 安装依赖

```bash
npm install
```

### 配置 .env 文件

在项目根目录下创建 `.env` 文件，内容如下：

```dotenv
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# PostgreSQL（Prisma）
DATABASE_URL="postgresql://user:password@127.0.0.1:5432/liangxiaobo?schema=public"
DIRECT_URL="postgresql://user:password@127.0.0.1:5432/liangxiaobo?schema=public"

# 管理员（/admin/visits 权限与导航「后台」入口）
ADMIN_USER_ID=
NEXT_PUBLIC_ADMIN_USER_ID=

# 可选：访问统计内部打点校验（不配置时仅接受本机 127.0.0.1/localhost 调用）
# TRACK_KEY=
# TRACK_INTERNAL_URL=http://127.0.0.1:3000
```

#### Clerk

1. 前往 [Clerk 官网](https://clerk.com/) 创建一个应用。
2. 将 Publishable Key 和 Secret Key 填入 `.env` 的 `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`、`CLERK_SECRET_KEY`。
3. 在 Clerk Dashboard → Users 中查看管理员账号的 user id，填入 `ADMIN_USER_ID` 和 `NEXT_PUBLIC_ADMIN_USER_ID`（两者相同）。

#### 数据库

1. 准备一个 PostgreSQL 数据库，将连接串填入 `DATABASE_URL`（`DIRECT_URL` 使用相同连接串即可）。
2. 在终端中运行以下命令创建 `Message` 与 `Visit` 表：

```bash
npx prisma db push
```

### 添加内容

#### 新增博客

在 `content/blog/` 下新建 `<slug>.mdx`，文件名即访问地址，例如 `content/blog/hello-world.mdx` 对应 `/blog/hello-world`。文件头部 frontmatter 示例：

```yaml
---
title: 文章标题
summary: 文章摘要
image: /images/xxx.png
author: Zephyr
publishedAt: '2026-01-15'
tag: AI
---
```

正文使用 Markdown/MDX 编写；图片放在 `public/images/` 下，正文中用 `![说明](/images/xxx.png)` 引用。

#### 新增项目

编辑 `lib/project.js` 中的 `PROJECTS` 数组，新增一个对象：

```javascript
{
  _id: "project-6",
  title: "项目名称",
  description: "项目描述",
  link: "https://github.com/xxx/yyy",
  tags: ["Next.js", "Prisma"],
  imageUrl: "/images/xxx.png",
}
```

注意：`link` 必须是合法的绝对地址，`imageUrl` 不能为空，否则项目页会报错。

### 启动开发服务器

```bash
npm run dev
```

在浏览器中访问 [localhost:3000](http://localhost:3000)。

### 生产构建与部署

```bash
npm run build
npm run start
```

线上环境通过 Nginx 将 443 端口反向代理到 `127.0.0.1:3000`，用 PM2 托管进程；更新内容后需重新构建并重启：

```bash
git pull
npm run build
pm2 restart personal-website
```

## 📁 目录结构

```
app/             页面与接口（首页、博客、项目、留言、后台、/api/track）
components/      页面组件（含 SkillsBar 技术栈图标）
content/blog/    博客文章（MDX）
lib/             数据读取与工具（blog.js、project.js、db.js、geoip.js 等）
prisma/          Prisma schema（Message、Visit）
public/          静态资源（images、icons 等）
scripts/         运维脚本（prune-visits.mjs 清理访问记录）
middleware.js    Clerk 中间件与访问打点
```

## 📄 致谢

- 网站参考了 [cali.so](https://cali.so/) 的设计。
- 感谢**智炫**设计背景图和渐变。
