"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { checkGithubUsername } from "@/actions/github";
import { Input } from "@/components/ui/input";
import type { FieldControlProps } from "@/components/forms/field";
import {
  isGithubUsername,
  normalizeGithubUsername,
  type GithubLookup,
} from "@/lib/validation";

/** Where the live check stands. "idle" = nothing typed yet. */
export type GithubCheck = { status: "idle" } | { status: "checking" } | GithubLookup;

const DEBOUNCE_MS = 500;

/** GitHub avatar URL at a given pixel size. */
function avatarAt(url: string, size: number) {
  try {
    const avatar = new URL(url);
    avatar.searchParams.set("s", String(size));
    return avatar.toString();
  } catch {
    return url;
  }
}

/** Matches the green of the QA discipline tile on the home page; AA on white. */
const VERIFIED_GREEN = "text-[#15803d]";

type GithubUsernameInputProps = FieldControlProps & {
  defaultValue?: string;
  /** Called whenever the check result changes. */
  onCheck: (check: GithubCheck) => void;
};

/**
 * GitHub username input that checks the account against GitHub as the
 * visitor types (after a short pause), and shows a green tick and the
 * account's avatar once it is verified. Problems are reported through the
 * parent's Field error, so the message sits where every other error does.
 */
export function GithubUsernameInput({
  defaultValue = "",
  onCheck,
  ...control
}: GithubUsernameInputProps) {
  const [value, setValue] = useState(defaultValue);
  const [check, setCheck] = useState<GithubCheck>({ status: "idle" });
  const latest = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const statusId = useId();

  // Keep the parent's callback in a ref, so it can change between renders.
  const onCheckRef = useRef(onCheck);
  useEffect(() => {
    onCheckRef.current = onCheck;
  });

  function update(next: GithubCheck) {
    setCheck(next);
    onCheckRef.current(next);
  }

  /** Checks the username after a short pause in typing. */
  function verify(raw: string) {
    const username = normalizeGithubUsername(raw);
    const request = ++latest.current;
    window.clearTimeout(timer.current);

    if (username === "") return update({ status: "idle" });
    if (!isGithubUsername(username)) return update({ status: "invalid" });

    update({ status: "checking" });
    timer.current = window.setTimeout(async () => {
      let result: GithubLookup;
      try {
        result = await checkGithubUsername(username);
      } catch {
        result = { status: "unavailable" };
      }
      // Ignore answers to anything but the latest thing typed.
      if (request === latest.current) update(result);
    }, DEBOUNCE_MS);
  }

  // When the form comes back with a username already filled in (after a
  // server error), check it again. Deferred so no state is set during render.
  useEffect(() => {
    if (!defaultValue) return;
    const start = window.setTimeout(() => verify(defaultValue), 0);
    return () => window.clearTimeout(start);
    // Only on mount: later changes go through onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const icon =
    check.status === "checking" ? (
      <LoaderCircle className="size-5 animate-spin text-muted-foreground" />
    ) : check.status === "found" ? (
      <CircleCheck className={`size-5 ${VERIFIED_GREEN}`} />
    ) : check.status === "idle" ? null : (
      <CircleX className="size-5 text-destructive" />
    );

  return (
    <>
      <div className="relative">
        <Input
          {...control}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={100}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            verify(event.target.value);
          }}
          aria-describedby={[control["aria-describedby"], statusId].filter(Boolean).join(" ")}
          className="pr-11"
        />
        {icon ? (
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
            {icon}
          </span>
        ) : null}
      </div>

      {/* Neutral and success states; errors are shown by the Field. */}
      <p id={statusId} aria-live="polite" className="min-h-0 text-sm empty:hidden">
        {check.status === "checking" ? (
          <span className="text-muted-foreground">Checking GitHub…</span>
        ) : check.status === "found" ? (
          <span className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium ${VERIFIED_GREEN}`}>
            {/* Plain img: a tiny remote avatar, not worth next/image config. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarAt(check.avatarUrl, 40)}
              alt=""
              width={20}
              height={20}
              className="size-5 rounded-full"
            />
            Verified: @{check.login}
            {check.name ? <span className="font-normal text-muted-foreground">({check.name})</span> : null}
          </span>
        ) : null}
      </p>
    </>
  );
}
