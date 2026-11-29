"use client";

import { useActionState } from "react";
import { CircleCheck, Trash2 } from "lucide-react";
import { cleanupAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

const initial: AdminFormState = { status: "idle" };

/** Deletes old archived messages or rejected applications, after typing DELETE. */
export function CleanupForm() {
  const [state, action, pending] = useActionState(cleanupAction, initial);

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="cleanup-target">Delete</Label>
          <NativeSelect id="cleanup-target" name="target" defaultValue="archived-messages">
            <option value="archived-messages">Archived client messages</option>
            <option value="rejected-applications">Rejected applications</option>
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cleanup-months">Older than</Label>
          <NativeSelect id="cleanup-months" name="months" defaultValue="12">
            <option value="3">3 months</option>
            <option value="6">6 months</option>
            <option value="12">12 months</option>
            <option value="24">24 months</option>
          </NativeSelect>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="cleanup-confirm">Type DELETE to confirm</Label>
        <Input id="cleanup-confirm" name="confirm" autoComplete="off" placeholder="DELETE" className="max-w-xs" />
        <p className="text-xs text-muted-foreground">This cannot be undone. Download a CSV backup first.</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="destructive" disabled={pending}>
          <Trash2 aria-hidden="true" data-icon="inline-start" />
          {pending ? "Deleting…" : "Delete old records"}
        </Button>
        <p aria-live="polite" className="text-sm">
          {state.status === "success" ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#15803d]">
              <CircleCheck aria-hidden="true" className="size-4" />
              {state.message}
            </span>
          ) : state.status === "error" ? (
            <span className="font-medium text-destructive">{state.message}</span>
          ) : null}
        </p>
      </div>
    </form>
  );
}
