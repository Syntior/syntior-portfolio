"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/*
 * The standard way to tell someone what happened. Every notification shows in
 * the top-right corner (see components/ui/toaster.tsx and DESIGN.md).
 *
 * Errors stay up longer than successes, so there is time to read them; both
 * pause while hovered and have a close button.
 */

const SUCCESS_MS = 5000;
const ERROR_MS = 8000;

export const notify = {
  success: (message: string, description?: string) =>
    toast.success(message, { description, duration: SUCCESS_MS }),
  error: (message: string, description?: string) =>
    toast.error(message, { description, duration: ERROR_MS }),
  warning: (message: string, description?: string) =>
    toast.warning(message, { description, duration: ERROR_MS }),
  info: (message: string, description?: string) =>
    toast.info(message, { description, duration: SUCCESS_MS }),
};

type ActionResult = { status: string; message?: string };

/**
 * Shows a Server Action's result as a notification. Pass the `state` from
 * `useActionState`. Each submit returns a new state object, so the same
 * message submitted twice still shows twice.
 *
 * `success: false` skips success messages, for forms that swap themselves
 * for a confirmation panel instead.
 */
export function useActionNotification(state: ActionResult, { success = true } = {}) {
  useEffect(() => {
    if (!state.message) return;
    if (state.status === "error") notify.error(state.message);
    else if (state.status === "success" && success) notify.success(state.message);
  }, [state, success]);
}
