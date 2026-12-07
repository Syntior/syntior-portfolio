"use client";

import { submitContactMessage } from "@/actions/contact";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/forms/field";
import { FormSuccess } from "@/components/forms/form-status";
import { useActionNotification } from "@/lib/notify";
import { Honeypot } from "@/components/forms/honeypot";
import { SubmitButton } from "@/components/forms/submit-button";
import { useValidatedForm } from "@/components/forms/use-validated-form";
import { contactSchema } from "@/lib/validation";

type ContactFormProps = {
  /**
   * Compact layout for side panels: stacked name and email, no visible
   * subject field (it is sent hidden with this value instead).
   */
  subject?: string;
  /** Which kind of page the form sits on, so /admin files the message there. */
  origin?: "technology" | "service";
  messageLabel?: string;
  submitLabel?: string;
};

export function ContactForm({
  subject,
  origin,
  messageLabel = "Message",
  submitLabel = "Send message",
}: ContactFormProps = {}) {
  const compact = subject !== undefined;
  const { state, formAction, pending, formRef, errors, onSubmit, onChange } =
    useValidatedForm(submitContactMessage, contactSchema);
  // Form-level errors show top-right; field errors stay under their fields.
  useActionNotification(state, { success: false });

  if (state.status === "success") {
    const firstName = state.values?.name?.split(" ")[0];
    return (
      <FormSuccess
        title={firstName ? `Thanks, ${firstName}. Message sent.` : "Thanks. Message sent."}
      >
        <p>
          {state.values?.email ? (
            <>
              We will reply to{" "}
              <strong className="font-medium text-foreground">
                {state.values.email}
              </strong>{" "}
              as soon as we can.
            </>
          ) : (
            "We will reply as soon as we can."
          )}
        </p>
      </FormSuccess>
    );
  }

  const values = state.values ?? {};

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      onChange={onChange}
      noValidate
      aria-label="Contact form"
      className={compact ? "relative space-y-5" : "relative space-y-6"}
    >
      <div className={compact ? "grid gap-5" : "grid gap-6 sm:grid-cols-2"}>
        <Field name="name" label="Name" required error={errors.name}>
          {(control) => (
            <Input
              {...control}
              type="text"
              autoComplete="name"
              maxLength={100}
              defaultValue={values.name}
            />
          )}
        </Field>

        <Field name="email" label="Email" required error={errors.email}>
          {(control) => (
            <Input
              {...control}
              type="email"
              autoComplete="email"
              maxLength={254}
              defaultValue={values.email}
            />
          )}
        </Field>
      </div>

      {compact ? (
        <input type="hidden" name="subject" value={subject} />
      ) : (
        <Field name="subject" label="Subject" error={errors.subject}>
          {(control) => (
            <Input
              {...control}
              type="text"
              maxLength={150}
              defaultValue={values.subject}
            />
          )}
        </Field>
      )}

      <Field name="message" label={messageLabel} required error={errors.message}>
        {(control) => (
          <Textarea
            {...control}
            rows={compact ? 4 : 6}
            maxLength={3000}
            defaultValue={values.message}
          />
        )}
      </Field>

      {origin ? <input type="hidden" name="origin" value={origin} /> : null}

      <Honeypot />

      <div
        className={
          compact
            ? "flex flex-col gap-3 [&>button]:w-full"
            : "flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5"
        }
      >
        <SubmitButton pending={pending} idleLabel={submitLabel} />
        <p className="text-xs text-muted-foreground">
          Fields marked <span className="text-primary">*</span> are required.
        </p>
      </div>
    </form>
  );
}
