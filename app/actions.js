"use server";

import { currentUser } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { generateNickname } from "@/lib/nickname";

const MAX_MESSAGE_LENGTH = 500;
const MAX_NAME_LENGTH = 20;
const IP_DAILY_LIMIT = 50;
const SITE_DAILY_LIMIT = 1000;

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

// 北京时间当天 00:00 对应的 UTC 时间
function startOfTodayInBeijing() {
  const offset = 8 * 60 * 60 * 1000;
  const beijingNow = new Date(Date.now() + offset);
  return new Date(
    Date.UTC(
      beijingNow.getUTCFullYear(),
      beijingNow.getUTCMonth(),
      beijingNow.getUTCDate()
    ) - offset
  );
}

function getClientIp(headerList) {
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return headerList.get("x-real-ip");
}

function cleanText(value) {
  return String(value ?? "").replace(CONTROL_CHARS, "").trim();
}

export async function createMessage(formData) {
  const message = cleanText(formData.get("message"));

  if (!message) {
    return { error: "请输入留言内容" };
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return { error: `留言内容不能超过 ${MAX_MESSAGE_LENGTH} 字` };
  }

  const user = await currentUser();

  let userName;
  if (user) {
    userName =
      user.username || user.fullName || user.firstName || "登录用户";
  } else {
    const inputName = cleanText(formData.get("userName"));
    if (inputName.length > MAX_NAME_LENGTH) {
      return { error: `昵称不能超过 ${MAX_NAME_LENGTH} 个字` };
    }
    userName = inputName || generateNickname();
  }

  const headerList = await headers();
  const ip = getClientIp(headerList);
  const since = startOfTodayInBeijing();

  if (ip) {
    const ipCount = await prisma.message.count({
      where: { ip, createdAt: { gte: since } },
    });
    if (ipCount >= IP_DAILY_LIMIT) {
      return { error: "今天留言次数已达上限" };
    }
  }

  const siteCount = await prisma.message.count({
    where: { createdAt: { gte: since } },
  });
  if (siteCount >= SITE_DAILY_LIMIT) {
    return { error: "当前留言人数过多，请明天再试" };
  }

  await prisma.message.create({
    data: {
      message,
      userId: user?.id ?? null,
      userName,
      userImg: user?.imageUrl ?? null,
      ip,
    },
  });

  revalidatePath("/message");

  return { success: true };
}
