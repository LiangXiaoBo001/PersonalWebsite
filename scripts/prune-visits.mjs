import { PrismaClient } from "@prisma/client";

// 访问记录保留天数，超期物理删除
const KEEP_DAYS = 180;

const prisma = new PrismaClient();

try {
  const cutoff = new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000);

  // 用原生 SQL 删除，避免依赖 Prisma Client 是否已重新生成
  const count = await prisma.$executeRaw`
    DELETE FROM "Visit" WHERE "createdAt" < ${cutoff}
  `;

  console.log(
    `[${new Date().toISOString()}] 删除 ${count} 条 ${KEEP_DAYS} 天前的访问记录`
  );
} catch (error) {
  console.error(`[${new Date().toISOString()}] 清理失败`, error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
