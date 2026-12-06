// Clerk 已停用。恢复登录时：取消 clerkMiddleware 的注释、删掉下面的 middleware 函数即可。
// import { clerkMiddleware } from "@clerk/nextjs/server";

import { NextResponse } from "next/server";

// export default clerkMiddleware();
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
