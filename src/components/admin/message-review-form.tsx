"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CircleCheck, Save } from "lucide-react";
import { markMessageReadAction, updateMessageAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  id: string;
  status: string;
  notes: string;
  statuses: readonly { value: string; label: string }[];
};

const initial: AdminFormState = { status: "idle" };

/** Status and team notes for one client message. Marks a new message as read on open. */
export function MessageReviewForm({ id, status, notes, statuses }: Props) {
  const [state, action, pending] = useActionState(updateMessageAction, initial);
  const [statusValue, setStatusValue] = useState(status === "new" ? "read" : status);
  const [notesValue, setNotesValue] = useState(notes);
  const marked = useRef(false);

  // Opening a new message counts as reading it (once).
  useEffect(() => {
    if (status === "new" && !marked.current) {
      marked.current = true;
      void markMessageReadAction(id);
    }
  }, [id, status]);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={id} />

      <div className="space-y-2">
        <Label htmlFor="message-status">Status</Label>
        <NativeSelect
          id="message-status"
          name="status"
          value={statusValue}
          onChange={(event) => setStatusValue(event.target.value)}
        >
          {statuses.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </NativeSelect>
        <p className="text-xs text-muted-foreground">
          Mark it Replied once you have answered, and Archived when it is done.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="message-notes">Team notes</Label>
        <Textarea
          id="message-notes"
          name="notes"
          rows={5}
          maxLength={5000}
          value={notesValue}
          onChange={(event) => setNotesValue(event.target.value)}
          placeholder="Only the team can see these notes."
        />
      </div>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          <Save aria-hidden="true" data-icon="inline-start" />
          {pending ? "Saving…" : "Save"}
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
