import MessageForm from "@/components/MessageForm";

import { currentUser } from "@clerk/nextjs/server";
import { Suspense } from "react";
import {
  GuestBookFormLoading,
  LoadingMessages,
} from "@/components/LoadingState";
import Messages from "@/components/Messages";
import MessageDescription from "@/components/MessageDescription";
import Image from "next/image";

export default async function MessagePage() {
  const user = await currentUser();

  return (
    <div className="flex flex-col w-full gap-20 lg:w-2/3">
      <MessageDescription />

      <Suspense fallback={<GuestBookFormLoading />}>
        <MessageForm showNameInput={!user}>
          {user ? (
            <Image
              src={user.imageUrl}
              width={40}
              height={40}
              alt="user profile image"
              className="rounded-full"
            />
          ) : (
            <div className="flex items-center justify-center w-10 h-10 text-sm rounded-full bg-secondary text-muted-foreground">
              匿
            </div>
          )}
        </MessageForm>
      </Suspense>

      <Suspense fallback={<LoadingMessages />}>
        <Messages />
      </Suspense>
    </div>
  );
}
