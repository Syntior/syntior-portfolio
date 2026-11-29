"use client";

import { useActionState, useState } from "react";
import { Dialog } from "radix-ui";
import { CircleCheck, Mail, Send, X } from "lucide-react";
import { sendInterviewEmailAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  INTERVIEW_TIME_ZONE_LABEL,
  interviewEmailParagraphs,
  interviewEmailSubject,
} from "@/lib/interview-email";

type Props = {
  id: string;
  /** Applicant. */
  name: string;
  email: string;
  /** Saved interview time, e.g. "Thursday, 17 December 2026 at 7:30 PM", or null. */
  when: string | null;
  /** e.g. "29 Nov 2026, 15:10 by Mukesh", or null if never sent. */
  lastSent: string | null;
  /** Signed-in team member, for the sign-off. */
  sender: string;
  from: string;
};

const initial: AdminFormState = { status: "idle" };

/** "Email the applicant": sends the interview invitation from Syntior Community. */
export function InterviewEmailCard({ id, name, email, when, lastSent, sender, from }: Props) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(sendInterviewEmailAction, initial);
  const [subject, setSubject] = useState(when ? interviewEmailSubject(when) : "");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");

  const preview = when ? interviewEmailParagraphs({ name, when, location, note, sender }) : [];

  return (
    <section aria-labelledby="email-applicant-heading" className="rounded-xl bg-card p-6 ring-1 ring-border">
      <h2 id="email-applicant-heading" className="font-brand text-xl font-medium tracking-tight">
        Email the applicant
      </h2>

      {!when ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Schedule an interview above and <strong className="font-medium text-foreground">save the review</strong>, then
          you can send the invitation from here.
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            Sends the interview invitation to <span className="font-medium text-foreground">{email}</span> from{" "}
            {from}.
          </p>
          <p className="mt-3 text-sm">
            {lastSent ? (
              <span className="inline-flex items-center gap-1.5 text-[#15803d]">
                <CircleCheck aria-hidden="true" className="size-4" />
                Last sent {lastSent}
              </span>
            ) : (
              <span className="text-muted-foreground">Not sent yet.</span>
            )}
          </p>
          {state.status === "success" && !open ? (
            <p role="status" className="mt-2 text-sm font-medium text-[#15803d]">
              {state.message}
            </p>
          ) : null}

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <Button type="button" className="mt-4">
                <Mail aria-hidden="true" data-icon="inline-start" />
                {lastSent ? "Send again" : "Send interview email"}
              </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/50 data-open:animate-in data-open:fade-in-0" />
              <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-card p-6 shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 sm:p-8">
                <Dialog.Title className="pr-10 font-brand text-2xl font-medium tracking-tight">
                  Send interview email
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                  To {name} &lt;{email}&gt; · from {from}
                </Dialog.Description>

                <form action={action} className="mt-6 grid gap-6 lg:grid-cols-2">
                  <input type="hidden" name="id" value={id} />
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email-subject">Subject</Label>
                      <Input
                        id="email-subject"
                        name="subject"
                        value={subject}
                        maxLength={200}
                        onChange={(event) => setSubject(event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email-location">Meeting link or location</Label>
                      <Input
                        id="email-location"
                        name="location"
                        value={location}
                        maxLength={300}
                        placeholder="e.g. https://meet.google.com/abc-defg-hij"
                        onChange={(event) => setLocation(event.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">Optional. Google Meet, Zoom, phone call or an address.</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email-note">Personal note</Label>
                      <Textarea
                        id="email-note"
                        name="note"
                        rows={4}
                        maxLength={2000}
                        value={note}
                        placeholder="Optional, e.g. Please join 5 minutes early."
                        onChange={(event) => setNote(event.target.value)}
                      />
                    </div>

                    {state.status === "error" ? (
                      <p role="alert" className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm">
                        {state.message}
                      </p>
                    ) : null}
                    {state.status === "success" ? (
                      <p role="status" className="flex items-start gap-2 rounded-lg border border-[#15803d]/40 bg-[#15803d]/10 p-3 text-sm">
                        <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#15803d]" />
                        {state.message}
                      </p>
                    ) : null}

                    <div className="flex flex-wrap gap-3">
                      <Button type="submit" disabled={pending}>
                        <Send aria-hidden="true" data-icon="inline-start" />
                        {pending ? "Sending…" : "Send email"}
                      </Button>
                      <Dialog.Close asChild>
                        <Button type="button" variant="outline">
                          {state.status === "success" ? "Close" : "Cancel"}
                        </Button>
                      </Dialog.Close>
                    </div>
                  </div>

                  {/* Preview: the same wording the applicant receives. */}
                  <div>
                    <p className="mb-2 text-sm font-medium">Preview</p>
                    <div className="overflow-hidden rounded-xl ring-1 ring-border">
                      <div className="bg-[#1d4ed8] px-5 py-3 font-semibold text-white">
                        Syntior <span className="font-normal opacity-85">Community</span>
                      </div>
                      <div className="space-y-3 p-5 text-sm leading-relaxed">
                        <p className="text-xs text-muted-foreground">Subject: {subject || interviewEmailSubject(when)}</p>
                        {preview.map((paragraph, index) =>
                          paragraph.startsWith("Your interview is scheduled for:") ? (
                            <div key={index} className="rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3">
                              <p className="text-xs font-semibold tracking-wide text-[#1e40af] uppercase">Your interview</p>
                              <p className="mt-1 font-bold">{when}</p>
                              <p className="text-xs text-muted-foreground">{INTERVIEW_TIME_ZONE_LABEL}</p>
                              {location.trim() ? (
                                <p className="mt-2">
                                  <strong>Where:</strong> {location.trim()}
                                </p>
                              ) : null}
                            </div>
                          ) : paragraph.startsWith("Where: ") ? null : (
                            <p key={index} className="whitespace-pre-line">
                              {paragraph}
                            </p>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </form>

                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" className="absolute top-4 right-4">
                    <X aria-hidden="true" className="size-5" />
                    <span className="sr-only">Close</span>
                  </Button>
                </Dialog.Close>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </>
      )}
    </section>
  );
}
