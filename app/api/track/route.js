import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { lookupIp } from "@/lib/geoip";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOT_PATTERN =
  /bot|spider|crawl|python|curl|wget|scan|httpclient|go-http|java\/|okhttp|headless|phantom/i;

function isInternalRequest(request) {
  const key = process.env.TRACK_KEY;
  if (key) {
    return request.headers.get("x-track-key") === key;
  }
  // 没配置 TRACK_KEY 时，只接受来自本机的内部调用
  const host = request.headers.get("host") ?? "";
  return /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host);
}

export async function POST(request) {
  if (!isInternalRequest(request)) {
    return new NextResponse(null, { status: 403 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  const ip = String(payload.ip ?? "").slice(0, 64);
  const path = String(payload.path ?? "").slice(0, 512);
  const ua = String(payload.ua ?? "").slice(0, 512);
  const referer = String(payload.referer ?? "").slice(0, 512);

  if (!path) {
    return new NextResponse(null, { status: 400 });
  }

  const geo = lookupIp(ip);
  const isBot = ua === "" || BOT_PATTERN.test(ua);

  try {
    await prisma.visit.create({
      data: {
        ip,
        path,
        ua,
        referer,
        isBot,
        country: geo?.country ?? null,
        province: geo?.province ?? null,
        city: geo?.city ?? null,
        isp: geo?.isp ?? null,
      },
    });
  } catch (error) {
    console.error("记录访问失败", error);
  }

  return new NextResponse(null, { status: 202 });
}
