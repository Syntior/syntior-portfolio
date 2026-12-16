"use client";

import { useEffect, useRef } from "react";
import { CircleCheck } from "lucide-react";

// Form-level errors are not shown here: they appear as a top-right
// notification (useActionNotification in "@/lib/notify"). See DESIGN.md.

type FormSuccessProps = {
  title: string;
  children: React.ReactNode;
};

/**
 * Confirmation panel shown in place of a form after a successful submit.
 * Focus moves to its heading so keyboard and screen-reader users land on the
 * confirmation instead of on a button that has just disappeared.
 */
export function FormSuccess({ title, children }: FormSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
      <CircleCheck className="size-8 text-primary" aria-hidden="true" />
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 font-brand text-2xl font-semibold tracking-tight outline-none sm:text-3xl"
      >
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-muted-foreground">{children}</div>
    </div>
  );
}
