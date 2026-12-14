"use client";

import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Avatar from "./Avatar";
import Navbar from "./Navbar";
import SignInAndOut from "./SignIn";
import GithubIcon from "@/public/icons/GithubIcon";
import Link from "next/link";

export default function Header() {
  const pathname = usePathname();
  const page = pathname.split("/").slice(0, 2).join("/");
  const { user, isLoaded } = useUser();
  const isAdmin =
    isLoaded && user?.id === process.env.NEXT_PUBLIC_ADMIN_USER_ID;

  return (
    <header className="grid w-full grid-flow-col grid-cols-3 sm:grid-cols-4">
      <Avatar page={page} />

      <Navbar page={page} />

      <div className="flex items-center justify-end gap-2">
        {isAdmin && (
          <Link
            href="/admin/visits"
            className="text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            后台
          </Link>
        )}
        <Link
          href="https://github.com/LiangXiaoBo001/PersonalWebsite"
          target="_blank"
          className="opacity-80 hover:opacity-100"
        >
          <GithubIcon />
        </Link>
        <SignInAndOut pathname={pathname} />
      </div>
    </header>
  );
}
