"use client";

/** Window event the chat widget listens for, so any button can open it. */
export const OPEN_CHAT_EVENT = "syntior:open-chat";

type OpenChatButtonProps = React.ComponentProps<"button">;

/** A button that opens the site chat widget. */
export function OpenChatButton({ children, ...props }: OpenChatButtonProps) {
  return (
    <button
      type="button"
      {...props}
      onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
    >
      {children}
    </button>
  );
}
