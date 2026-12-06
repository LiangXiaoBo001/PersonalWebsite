"use client";

// Clerk 已停用（部署环境未配置生产实例），保留一个禁用的登录按钮占位。
// 需要恢复登录时：取消下面的 Clerk 引入，并恢复 SignedIn / SignedOut 结构。
// import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import { UserPlus } from "lucide-react";

export default function SignInAndOut() {
  return (
    <div className="flex items-center justify-end h-14">
      <Button
        variant="ghost"
        size="icon"
        className="rounded-xl opacity-40 cursor-not-allowed"
        disabled
        title="登录功能暂未开放"
      >
        <UserPlus />
      </Button>
    </div>
  );
}
