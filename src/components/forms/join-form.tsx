"use client";

import { useState } from "react";
import { Info, Lock } from "lucide-react";
import { submitJoinApplication } from "@/actions/join";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/forms/field";
import { MultiSearchSelect, SearchSelect } from "@/components/forms/search-select";
import { AI_TOOLS_NONE, aiToolOptions, areaOptions, skillOptions } from "@/data/join-options";
import { FormSuccess } from "@/components/forms/form-status";
import { useActionNotification } from "@/lib/notify";
import { Honeypot } from "@/components/forms/honeypot";
import { SubmitButton } from "@/components/forms/submit-button";
import { useValidatedForm } from "@/components/forms/use-validated-form";
import { GithubUsernameInput, type GithubCheck } from "@/components/forms/github-username-input";
import {
  githubLookupError,
  interestLabel,
  joinSchema,
  SKILL_SEPARATOR,
  splitSkills,
} from "@/lib/validation";

/** The three steps after applying. No timelines or outcomes are promised. */
const nextSteps = [
  "We review your application.",
  "We share the Contributor Agreement so you can read through it.",
  "We assign your starting level, so you know exactly where to begin.",
];

/** A required "I agree" tick box with its own error message. */
function Consent({
  name,
  checked,
  error,
  children,
}: {
  name: string;
  checked: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          name={name}
          defaultChecked={checked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 size-4 shrink-0 accent-primary"
        />
        <span>
          {children}
          <span aria-hidden="true" className="text-primary"> *</span>
        </span>
      </label>
      {error ? (
        <p id={errorId} className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type JoinFormProps = {
  /** Area to pre-select, e.g. when the visitor picked a track first. */
  defaultArea?: string;
};

export function JoinForm({ defaultArea }: JoinFormProps = {}) {
  const { state, formAction, pending, formRef, errors, onSubmit, onChange, clearError } =
    useValidatedForm(submitJoinApplication, joinSchema);
  // Form-level errors show top-right; field errors stay under their fields.
  useActionNotification(state, { success: false });
  const [github, setGithub] = useState<GithubCheck>({ status: "idle" });
  const [githubBlocked, setGithubBlocked] = useState<string | null>(null);

  // Live result of the GitHub check, as an error for the Field.
  const githubError =
    errors.github ?? githubBlocked ?? githubLookupError(github.status);

  function onGithubCheck(check: GithubCheck) {
    setGithub(check);
    setGithubBlocked(null);
  }

  /** The usual checks, then: no submitting until GitHub has confirmed the account. */
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    onSubmit(event);
    if (event.defaultPrevented || github.status === "found") return;

    event.preventDefault();
    setGithubBlocked(
      github.status === "checking"
        ? "Still checking your GitHub username. Please wait a moment."
        : (githubLookupError(github.status) ??
            "Enter your GitHub username so we can verify it."),
    );
    formRef.current?.querySelector<HTMLInputElement>('input[name="github"]')?.focus();
  }

  if (state.status === "success") {
    const firstName = state.values?.name?.split(" ")[0];
    return (
      <FormSuccess
        title={firstName ? `Thanks, ${firstName}. Your application is in.` : "Thanks. Your application is in."}
      >
        <p>
          {state.values?.email ? (
            <>
              We will write to you at{" "}
              <strong className="font-medium text-foreground">
                {state.values.email}
              </strong>
              . Here is what happens next:
            </>
          ) : (
            "Here is what happens next:"
          )}
        </p>
        <ol className="space-y-3">
          {nextSteps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-border font-mono text-xs text-primary"
              >
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="flex items-start gap-2 text-sm">
          <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <span>
            Your details are handled confidentially and used only to review your
            application.
          </span>
        </p>
        <p className="text-sm">
          Applying does not guarantee a place, a role or payment. It is the
          first step in getting to know each other.
        </p>
      </FormSuccess>
    );
  }

  const values = state.values ?? {};

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      onChange={onChange}
      noValidate
      aria-label="Contributor application"
      className="relative space-y-6"
    >
      <div className="grid gap-6 sm:grid-cols-2">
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

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          name="phone"
          label="Mobile number"
          required
          hint="With country code, e.g. +92 300 1234567"
          error={errors.phone}
        >
          {(control) => (
            <Input
              {...control}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              maxLength={25}
              defaultValue={values.phone}
            />
          )}
        </Field>

        <Field
          name="github"
          label="GitHub username"
          required
          hint={github.status === "idle" ? "For example: octocat" : undefined}
          error={githubError}
        >
          {(control) => (
            <GithubUsernameInput
              {...control}
              defaultValue={values.github}
              onCheck={onGithubCheck}
            />
          )}
        </Field>

        <div className="sm:col-span-2">
          <Field name="area" label="Area of interest" required error={errors.area}>
            {(control) => (
              <SearchSelect
                {...control}
                options={areaOptions}
                placeholder="Search areas, or type your own…"
                otherLabel="Type your area of interest"
                defaultValue={values.area ?? (defaultArea ? interestLabel(defaultArea) : "")}
                onValueChange={() => clearError("area")}
              />
            )}
          </Field>
        </div>
      </div>

      <div className="space-y-3">
        <Field
          name="skills"
          label="Skills"
          required
          hint="Pick up to 15, for example React, Python or Figma."
          error={errors.skills}
        >
          {(control) => (
            <MultiSearchSelect
              {...control}
              options={skillOptions}
              placeholder="Search skills, or type your own and press Enter…"
              separator={SKILL_SEPARATOR}
              chosenLabel="Chosen skills"
              otherLabel="Type another skill"
              defaultValue={values.skills ? splitSkills(values.skills) : []}
              onValueChange={() => clearError("skills")}
            />
          )}
        </Field>

        <Field
          name="aiTools"
          label="Which AI tools do you use?"
          required
          hint="Tick all that apply, or choose “None yet”."
          error={errors.aiTools}
        >
          {(control) => (
            <MultiSearchSelect
              {...control}
              options={aiToolOptions}
              exclusive={AI_TOOLS_NONE}
              placeholder="Search AI tools, or type your own and press Enter…"
              separator={SKILL_SEPARATOR}
              max={25}
              chosenLabel="Chosen AI tools"
              otherLabel="Type another AI tool"
              defaultValue={values.aiTools ? splitSkills(values.aiTools) : []}
              onValueChange={() => clearError("aiTools")}
            />
          )}
        </Field>

        <p className="flex items-start gap-2 rounded-lg bg-secondary px-3 py-2.5 text-sm text-muted-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            Can&apos;t find your area, a skill or an AI tool? Choose{" "}
            <strong className="font-medium text-foreground">Other (type your own)</strong> at the
            bottom of its list and add it yourself. You can add as many as you need.
          </span>
        </p>
      </div>

      <Field
        name="motivation"
        label="Why do you want to join?"
        required
        hint="A few sentences on what you want to learn and build."
        error={errors.motivation}
      >
        {(control) => (
          <Textarea
            {...control}
            rows={5}
            maxLength={1500}
            defaultValue={values.motivation}
          />
        )}
      </Field>

      {/* Privacy notice and the two required confirmations. */}
      <div className="space-y-4 border-t border-border pt-6">
        <div className="flex items-start gap-3">
          <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="text-sm leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">Privacy notice</p>
            <p className="mt-1">
              Your contact details are used solely to review your application and to contact
              you about it. They are handled confidentially and accessed only by authorised
              Syntior personnel.
            </p>
          </div>
        </div>

        <Consent
          name="acknowledge"
          checked={values.acknowledge === "on"}
          error={errors.acknowledge}
        >
          I confirm that the information provided is accurate, and I consent to Syntior using
          it to review my application.
        </Consent>

        <Consent name="acceptTerms" checked={values.acceptTerms === "on"} error={errors.acceptTerms}>
          I have read and agree to the{" "}
          <a
            href="/community/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline underline-offset-4"
          >
            Syntior Community Terms and Conditions
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          , and I will follow them in full as a member of the community.
        </Consent>
      </div>

      <Honeypot />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <SubmitButton pending={pending} idleLabel="Submit application" />
        <p className="text-xs text-muted-foreground">
          Fields marked <span className="text-primary">*</span> are required.
        </p>
      </div>
    </form>
  );
}
