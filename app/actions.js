"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createMessage(formData) {
  const message = (formData.get("message") || "").toString().trim();

  if (!message) {
    return { message: "Please enter something!" };
  }

  const nickname = (formData.get("nickname") || "").toString().trim();

  await prisma.message.create({
    data: {
      message,
      userId: "guest",
      userName: nickname || "匿名访客",
      userImg: "",
    },
  });

  revalidatePath("/message");
}
