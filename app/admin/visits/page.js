import Link from "next/link";
import prisma from "@/lib/db";

const PAGE_SIZE = 50;

export const dynamic = "force-dynamic";

const timeFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const FILTERS = [
  { key: "all", label: "全部" },
  { key: "human", label: "真人" },
  { key: "bot", label: "机器人" },
];

function formatLocation(visit) {
  const parts = [visit.country, visit.province, visit.city].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "未知";
}

export default async function VisitsPage({ searchParams }) {
  const params = await searchParams;
  const type = FILTERS.some((filter) => filter.key === params.type)
    ? params.type
    : "all";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const where =
    type === "human" ? { isBot: false } : type === "bot" ? { isBot: true } : {};

  const [visits, total, humans, bots] = await Promise.all([
    prisma.visit.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.visit.count(),
    prisma.visit.count({ where: { isBot: false } }),
    prisma.visit.count({ where: { isBot: true } }),
  ]);

  const filteredTotal = type === "human" ? humans : type === "bot" ? bots : total;
  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="mb-2 text-4xl font-semibold">访问统计</h1>
        <p className="text-sm text-muted-foreground">
          记录最近访问的时间、IP、归属地与页面
        </p>
      </div>

      <ul className="grid grid-cols-3 gap-4">
        {[
          { label: "总访问", value: total },
          { label: "真人", value: humans },
          { label: "机器人", value: bots },
        ].map((item) => (
          <li
            key={item.label}
            className="px-5 py-4 rounded-xl shadow-[0_0px_1.2px_rgb(140,140,140)]"
          >
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-2xl font-bold">{item.value}</p>
          </li>
        ))}
      </ul>

      <ul className="flex items-center gap-2 text-sm">
        {FILTERS.map((filter) => {
          const isActive = filter.key === type;
          return (
            <li key={filter.key}>
              <Link
                href={`/admin/visits?type=${filter.key}`}
                className={`px-4 py-1.5 rounded-full border border-muted-foreground/20 ${
                  isActive
                    ? "bg-foreground text-background font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {filter.label}
              </Link>
            </li>
          );
        })}
        <li className="ml-auto text-muted-foreground">
          共 {filteredTotal} 条，第 {page} / {totalPages} 页
        </li>
      </ul>

      <div className="overflow-x-auto rounded-xl shadow-[0_0px_1.2px_rgb(140,140,140)]">
        <table className="w-full text-sm whitespace-nowrap">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b border-muted-foreground/10">
              <th className="px-4 py-3 font-medium">时间</th>
              <th className="px-4 py-3 font-medium">IP</th>
              <th className="px-4 py-3 font-medium">归属地</th>
              <th className="px-4 py-3 font-medium">运营商</th>
              <th className="px-4 py-3 font-medium">路径</th>
              <th className="px-4 py-3 font-medium">类型</th>
              <th className="px-4 py-3 font-medium">UA</th>
            </tr>
          </thead>
          <tbody>
            {visits.map((visit) => (
              <tr
                key={visit.id}
                className="border-b border-muted-foreground/5 last:border-0"
              >
                <td className="px-4 py-3">
                  {timeFormatter.format(new Date(visit.createdAt))}
                </td>
                <td className="px-4 py-3">{visit.ip || "-"}</td>
                <td className="px-4 py-3">{formatLocation(visit)}</td>
                <td className="px-4 py-3">{visit.isp || "-"}</td>
                <td className="px-4 py-3">{visit.path}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full ${
                      visit.isBot
                        ? "bg-muted text-muted-foreground"
                        : "bg-green-500/10 text-green-500"
                    }`}
                  >
                    {visit.isBot ? "机器人" : "真人"}
                  </span>
                </td>
                <td
                  className="px-4 py-3 max-w-[220px] truncate text-muted-foreground"
                  title={visit.ua ?? ""}
                >
                  {visit.ua || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {visits.length === 0 && (
          <p className="py-16 text-sm text-center text-muted-foreground">
            暂无访问记录
          </p>
        )}
      </div>

      <div className="flex items-center justify-center gap-4 text-sm">
        {page > 1 ? (
          <Link
            href={`/admin/visits?type=${type}&page=${page - 1}`}
            className="hover:underline"
          >
            上一页
          </Link>
        ) : (
          <span className="text-muted-foreground/40">上一页</span>
        )}
        {page < totalPages ? (
          <Link
            href={`/admin/visits?type=${type}&page=${page + 1}`}
            className="hover:underline"
          >
            下一页
          </Link>
        ) : (
          <span className="text-muted-foreground/40">下一页</span>
        )}
      </div>
    </div>
  );
}
