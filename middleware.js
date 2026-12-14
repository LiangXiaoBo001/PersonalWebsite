import { clerkMiddleware } from "@clerk/nextjs/server";

const clerk = clerkMiddleware();

const TRACK_INTERNAL_URL =
  process.env.TRACK_INTERNAL_URL || "http://127.0.0.1:3000";

// 只记录真实的页面访问：跳过接口、静态资源、后台页和预取请求
function shouldTrack(request) {
  const { pathname } = request.nextUrl;
  if (request.method !== "GET") return false;
  if (pathname.startsWith("/api") || pathname.startsWith("/_next")) return false;
  if (pathname.startsWith("/admin")) return false;
  if (pathname.includes(".")) return false;
  if (request.headers.get("next-router-prefetch") === "1") return false;
  if (request.headers.get("purpose") === "prefetch") return false;
  return true;
}

async function sendVisit(request) {
  const payload = {
    ip: (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(),
    path: request.nextUrl.pathname,
    ua: request.headers.get("user-agent") ?? "",
    referer: request.headers.get("referer") ?? "",
  };

  await fetch(`${TRACK_INTERNAL_URL}/api/track`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(process.env.TRACK_KEY ? { "x-track-key": process.env.TRACK_KEY } : {}),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export default function middleware(request, event) {
  if (shouldTrack(request)) {
    event.waitUntil(sendVisit(request).catch(() => {}));
  }
  return clerk(request, event);
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
