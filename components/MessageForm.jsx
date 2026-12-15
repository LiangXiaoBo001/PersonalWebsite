"use client";

import { useFormStatus } from "react-dom";
import { useRef, useState } from "react";
import { createMessage } from "@/app/actions";
import TextareaAutosize from "react-textarea-autosize";
import { Send } from "lucide-react";
import { toast } from "sonner";

export default function MessageForm({ children, showNameInput = false }) {
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const isEmpty = text === "";
  const textareaRef = useRef(null);

  function handleAreaClick(e) {
    if (e.target.closest("input, textarea, button, a")) return;
    textareaRef.current?.focus();
  }

  return (
    <form
      action={async (formData) => {
        try {
          const result = await createMessage(formData);
          if (result?.error) {
            toast.error(result.error);
            return;
          }
          setText("");
          setName("");
          toast.success("留言已发送");
        } catch (error) {
          toast.error(error.message || "留言发送失败，请稍后重试");
        }
      }}
    >
      <div
        className="flex gap-2 rounded-md shadow-[0_0px_1.2px_rgb(140,140,140)] p-3 min-h-20 "
        onClick={handleAreaClick}
      >
        <div className="w-12 h-12 shrink-0">{children}</div>
        <MessageInput
          text={text}
          setText={setText}
          isEmpty={isEmpty}
          showNameInput={showNameInput}
          name={name}
          setName={setName}
          textareaRef={textareaRef}
        />
      </div>
    </form>
  );
}

// New component to properly use useFormStatus
function MessageInput({
  text,
  setText,
  isEmpty,
  showNameInput,
  name,
  setName,
  textareaRef,
}) {
  const { pending } = useFormStatus();

  return (
    <div className="flex flex-col flex-grow gap-4 justify-between">
      {showNameInput && (
        <input
          type="text"
          name="userName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={pending}
          maxLength={20}
          placeholder="昵称"
          className="w-full px-2 py-1 text-sm bg-transparent border-b border-muted outline-none placeholder-muted-foreground text-muted-foreground disabled:opacity-50"
        />
      )}

      <TextareaAutosize
        ref={textareaRef}
        disabled={pending}
        className="p-0 w-full text-sm bg-transparent border-none outline-none resize-none placeholder-muted-foreground text-muted-foreground disabled:opacity-50"
        placeholder="留下想说的话…"
        name="message"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={500}
      />

      <div
        className={`${isEmpty ? "opacity-0" : "opacity-100"} transition-opacity duration-1000 text-xs text-muted-foreground flex items-center justify-between gap-2`}
      >
        <span>{text.length}/500 </span>
        <button
          disabled={pending || isEmpty}
          type="submit"
          className="flex items-center justify-center gap-1.5"
        >
          <Send size={15} />
          <span className="font-bold">发送</span>
        </button>
      </div>
    </div>
  );
}
