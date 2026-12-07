"use client";

import { useId } from "react";
import { submitConsultation } from "@/actions/consultation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/forms/field";
import { FileDrop } from "@/components/forms/file-drop";
import { FormSuccess } from "@/components/forms/form-status";
import { useActionNotification } from "@/lib/notify";
import { Honeypot } from "@/components/forms/honeypot";
import { SubmitButton } from "@/components/forms/submit-button";
import { useValidatedForm } from "@/components/forms/use-validated-form";
import { consultationSchema, contactMethods } from "@/lib/validation";

/**
 * "Need a consultation?" form: what the visitor needs, who they are, and how
 * they would like us to get back to them.
 */
export function ConsultationForm() {
  const uid = useId();
  const { state, formAction, pending, formRef, errors, onSubmit, onChange } =
    useValidatedForm(submitConsultation, consultationSchema);
  // Form-level errors show top-right; field errors stay under their fields.
  useActionNotification(state, { success: false });

  if (state.status === "success") {
    const firstName = state.values?.name?.split(" ")[0];
    return (
      <FormSuccess
        title={firstName ? `Thanks, ${firstName}. Request sent.` : "Thanks. Request sent."}
      >
        <p>
          {state.values?.email ? (
            <>
              We will get back to you at{" "}
              <strong className="font-medium text-foreground">
                {state.values.email}
              </strong>{" "}
              as soon as we can.
            </>
          ) : (
            "We will get back to you as soon as we can."
          )}
        </p>
      </FormSuccess>
    );
  }

  const values = state.values ?? {};
  const method = values.contactMethod || "any";
  const methodLegendId = `${uid}-method`;
  const ndaId = `${uid}-nda`;

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      onChange={onChange}
      noValidate
      aria-label="Consultation request"
      className="relative space-y-6"
    >
      <Field
        name="message"
        label="How can we help you?"
        required
        hideLabel
        error={errors.message}
      >
        {(control) => (
          <Textarea
            {...control}
            rows={5}
            maxLength={3000}
            placeholder="How can we help you? *"
            defaultValue={values.message}
          />
        )}
      </Field>

      <FileDrop name="files" error={errors.files} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label="Full name" required hideLabel error={errors.name}>
          {(control) => (
            <Input
              {...control}
              type="text"
              autoComplete="name"
              placeholder="Full name *"
              maxLength={100}
              defaultValue={values.name}
            />
          )}
        </Field>

        <Field name="company" label="Company" hideLabel error={errors.company}>
          {(control) => (
            <Input
              {...control}
              type="text"
              autoComplete="organization"
              placeholder="Company"
              maxLength={150}
              defaultValue={values.company}
            />
          )}
        </Field>

        <Field name="email" label="Work email" required hideLabel error={errors.email}>
          {(control) => (
            <Input
              {...control}
              type="email"
              autoComplete="email"
              placeholder="Work email *"
              maxLength={254}
              defaultValue={values.email}
            />
          )}
        </Field>

        <Field name="phone" label="Phone" hideLabel error={errors.phone}>
          {(control) => (
            <Input
              {...control}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              maxLength={30}
              placeholder="Phone, e.g. +1 555 000 0000"
              defaultValue={values.phone}
            />
          )}
        </Field>
      </div>

      <fieldset
        aria-labelledby={methodLegendId}
        className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6"
      >
        <legend id={methodLegendId} className="float-left text-sm font-medium sm:mr-1">
          Preferred way of communication:
        </legend>
        {contactMethods.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2 text-sm"
          >
            <input
              type="radio"
              name="contactMethod"
              value={option.value}
              defaultChecked={method === option.value}
              className="size-4 accent-primary"
            />
            {option.label}
          </label>
        ))}
      </fieldset>

      <Honeypot />

      {/* NDA switch on the left, Send on the right; stacked on phones. */}
      <div className="flex flex-col gap-5 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <label htmlFor={ndaId} className="cursor-pointer text-sm font-medium">
              I&apos;d like to sign an NDA
            </label>
            <span className="relative inline-flex">
              <input
                id={ndaId}
                type="checkbox"
                role="switch"
                name="nda"
                defaultChecked={values.nda === "on"}
                className="peer h-6 w-11 cursor-pointer appearance-none rounded-full bg-input transition-colors checked:bg-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-background shadow-sm transition-transform peer-checked:translate-x-5"
              />
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Fields marked <span className="text-primary">*</span> are required.
          </p>
        </div>

        <div className="[&>button]:w-full sm:[&>button]:w-auto sm:[&>button]:min-w-44">
          <SubmitButton pending={pending} idleLabel="Send" />
        </div>
      </div>
    </form>
  );
}
