import { currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "访问统计",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  const adminId = process.env.ADMIN_USER_ID;
  const user = await currentUser();

  // 服务端兜底校验：非管理员直接当作页面不存在
  if (!adminId || !user || user.id !== adminId) {
    notFound();
  }

  return <div className="w-full">{children}</div>;
}
