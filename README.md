<h1 align="center">Liang Xiaobo's Personal Website</h1>

<p align="center"><a href="./public/docs/README_CN.md">简体中文</a></p>

<p align="center">A personal website for developers (<a href="https://liangxiaobo.cn">liangxiaobo.cn</a>)</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-orange"/>
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen"/>
  <img src="https://img.shields.io/badge/Powered%20by-Next.js-blue"/>
</p>

![home page picture](./public/images/home.png)

## ✨ Features

- **Home**: personal intro, recent posts (latest 3 blogs), tech stack icons with hover tooltips
- **Blog**: posts are MDX files under `content/blog/`; the filename is the URL (`/blog/<filename>`), sorted by `publishedAt` descending
- **Projects**: project list (data currently defined in the `PROJECTS` array in `lib/project.js`)
- **Guestbook** (`/message`): anonymous messages without login (auto-generated nickname when left blank) plus signed-in Clerk users; server-side validation and rate limiting (50 per IP per day, 1000 per site per day)
- **Visit analytics** (`/admin/visits`): middleware reports page views, storing IP, geo location, UA, referer and bot flag; admin-only (`ADMIN_USER_ID`); `scripts/prune-visits.mjs` removes records older than 180 days
- Chinese UI throughout

## ⚙️ Tech Stack

- Framework: **React 18 + Next.js 15 (App Router)**
- Styling: **Tailwind CSS** + **Shadcn UI**
- Animation: **Framer Motion**
- Database: **PostgreSQL** (self-hosted)
- ORM: **Prisma**
- Authentication: **Clerk**
- Content: blog via **MDX** (`next-mdx-remote` + `gray-matter`)
- Deployment: **Tencent Cloud Ubuntu server + Nginx + PM2**, HTTPS via Let's Encrypt

> Note: `@upstash/redis`, `next-sanity` dependencies, `lib/sanity.js` and `lib/spotify.js` are still present in the repo but not wired up/enabled, so no env vars are needed for them.

## 💡 Get Started

### Requirements

- [Node.js](https://nodejs.org/) 22.12 or later (required by `ip2region`, tested with v22.21.1)
- PostgreSQL database

### Clone the repository

```bash
git clone https://github.com/LiangXiaoBo001/PersonalWebsite.git
cd PersonalWebsite
```

### Install dependencies

```bash
npm install
```

### .env file

Create a `.env` file in the project root:

```dotenv
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# PostgreSQL (Prisma)
DATABASE_URL="postgresql://user:password@127.0.0.1:5432/liangxiaobo?schema=public"
DIRECT_URL="postgresql://user:password@127.0.0.1:5432/liangxiaobo?schema=public"

# Admin (/admin/visits access and the "后台" nav link)
ADMIN_USER_ID=
NEXT_PUBLIC_ADMIN_USER_ID=

# Optional: internal check for visit tracking (defaults to 127.0.0.1/localhost only)
# TRACK_KEY=
# TRACK_INTERNAL_URL=http://127.0.0.1:3000
```

#### Clerk

1. Create an application at [Clerk](https://clerk.com/).
2. Copy the Publishable Key and Secret Key into `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
3. Find your admin user id in Clerk Dashboard → Users and set it as both `ADMIN_USER_ID` and `NEXT_PUBLIC_ADMIN_USER_ID`.

#### Database

1. Prepare a PostgreSQL database and put its connection string in `DATABASE_URL` (`DIRECT_URL` can use the same string).
2. Create the `Message` and `Visit` tables:

```bash
npx prisma db push
```

### Adding content

#### New blog post

Create `<slug>.mdx` under `content/blog/`; the filename becomes the URL (e.g. `content/blog/hello-world.mdx` → `/blog/hello-world`). Frontmatter example:

```yaml
---
title: Post title
summary: Post summary
image: /images/xxx.png
author: Zephyr
publishedAt: '2026-01-15'
tag: AI
---
```

Write the body in Markdown/MDX. Put images in `public/images/` and reference them as `![alt](/images/xxx.png)`.

#### New project

Add an entry to the `PROJECTS` array in `lib/project.js`:

```javascript
{
  _id: "project-6",
  title: "Project name",
  description: "Project description",
  link: "https://github.com/xxx/yyy",
  tags: ["Next.js", "Prisma"],
  imageUrl: "/images/xxx.png",
}
```

`link` must be a valid absolute URL and `imageUrl` must not be empty, otherwise the projects page errors.

### Run the dev server

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000).

### Production build & deploy

```bash
npm run build
npm run start
```

In production Nginx reverse-proxies 443 to `127.0.0.1:3000` and PM2 supervises the process. After content changes, rebuild and restart:

```bash
git pull
npm run build
pm2 restart personal-website
```

## 📁 Project Structure

```
app/             pages & API routes (home, blog, project, message, admin, /api/track)
components/      UI components (incl. SkillsBar tech icons)
content/blog/    blog posts (MDX)
lib/             data access & helpers (blog.js, project.js, db.js, geoip.js, ...)
prisma/          Prisma schema (Message, Visit)
public/          static assets (images, icons, ...)
scripts/         ops scripts (prune-visits.mjs)
middleware.js    Clerk middleware & visit tracking
```

## 📄 Acknowledgements

- Design inspired by [cali.so](https://cali.so/).
- Thanks **Zhixuan** for the background image and gradient.
