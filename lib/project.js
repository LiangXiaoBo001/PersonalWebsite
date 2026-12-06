// 临时写死的项目数据（mock）
// 以后接真实数据时，把 getProjects 改回请求 Sanity / 你的接口即可。
// 注意：Projects.jsx 会用 new URL(link).host 和 <Image src={imageUrl}>，
// 所以 link 必须是合法绝对地址，imageUrl 不能为空，否则整页会报错。
const PROJECTS = [
  {
    _id: "project-1",
    title: "教育测评平台",
    description: "在线组卷、作答、自动评分与学情分析，支撑多校区考试全流程。",
    link: "https://github.com/liangxiaobo/edu-assessment",
    tags: ["Spring Boot", "MyBatis-Plus", "Vue"],
    imageUrl: "/images/home.png",
  },
  {
    _id: "project-2",
    title: "课堂互动答题系统",
    description: "实时答题、抢答与数据看板，低延迟同步课堂状态。",
    link: "https://github.com/liangxiaobo/classroom-quiz",
    tags: ["Spring Boot", "WebSocket", "Redis"],
    imageUrl: "/images/ReAct.png",
  },
  {
    _id: "project-3",
    title: "视频点播与转码服务",
    description: "对接 HLS 取流，MinIO 私有化存储与播放鉴权。",
    link: "https://github.com/liangxiaobo/video-vod",
    tags: ["Java", "HLS", "MinIO"],
    imageUrl: "/images/supabase1.png",
  },
  {
    _id: "project-4",
    title: "审批流程引擎定制",
    description: "基于 Flowable 定制多级审批、动态表单与流程可视化。",
    link: "https://github.com/liangxiaobo/flowable-approval",
    tags: ["Flowable", "Spring Boot"],
    imageUrl: "/images/clerk1.png",
  },
  {
    _id: "project-5",
    title: "个人作品集",
    description: "黑白艺术期刊风格的个人网站，记录经历与项目。",
    link: "https://github.com/liangxiaobo/personal-site",
    tags: ["React", "Vite", "TypeScript"],
    imageUrl: "/images/nextjs.png",
  },
];

export async function getProjects() {
  return PROJECTS;
}
