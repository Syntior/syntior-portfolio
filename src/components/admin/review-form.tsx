"use client";

import { useActionState, useState } from "react";
import { CircleCheck, Save } from "lucide-react";
import { updateApplicationAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { InterviewPicker } from "@/components/admin/interview-picker";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type ReviewFormProps = {
  id: string;
  status: string;
  /** "YYYY-MM-DDTHH:mm" in Pakistan time, or "". */
  interviewAt: string;
  notes: string;
  statuses: readonly { value: string; label: string }[];
};

const initial: AdminFormState = { status: "idle" };

/** The team's review of one application. */
export function ReviewForm({ id, status, interviewAt, notes, statuses }: ReviewFormProps) {
  const [state, action, pending] = useActionState(updateApplicationAction, initial);
  // Controlled, so the fields keep what was saved: React resets uncontrolled
  // form fields after a form action finishes.
  const [statusValue, setStatusValue] = useState(status);
  const [interviewValue, setInterviewValue] = useState(interviewAt);
  const [notesValue, setNotesValue] = useState(notes);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={id} />

      <div className="space-y-2">
        <Label htmlFor="review-status">Status</Label>
        <NativeSelect
          id="review-status"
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
      </div>

      <div className="space-y-2">
        <p id="review-interview-label" className="text-sm leading-none font-medium">
          Interview date and time
        </p>
        <input type="hidden" name="interview_at" value={interviewValue} />
        <InterviewPicker
          labelId="review-interview-label"
          value={interviewValue}
          onChange={(next) => {
            setInterviewValue(next);
            // Picking a time for a new applicant means an interview is now scheduled.
            if (next && statusValue === "new") setStatusValue("interview_scheduled");
          }}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="review-notes">Team notes</Label>
        <Textarea
          id="review-notes"
          name="notes"
          rows={6}
          maxLength={5000}
          value={notesValue}
          onChange={(event) => setNotesValue(event.target.value)}
          placeholder="Only the team can see these notes."
        />
      </div>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          <Save aria-hidden="true" data-icon="inline-start" />
          {pending ? "Saving…" : "Save review"}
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
