"use client";

import * as React from "react";
import { DropdownMenu } from "radix-ui";
import { Check, Copy, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

type EmailLinkProps = Omit<React.ComponentProps<"button">, "type"> & {
  /** The address to write to, e.g. info@syntior.com. */
  address: string;
  /** Optional subject line, filled in for the visitor. */
  subject?: string;
  /** Which edge of the trigger the menu lines up with. "end" for buttons on the right. */
  align?: "start" | "end";
};

/**
 * An email address that opens a small menu: Gmail, Outlook, the visitor's
 * email app, or copy the address.
 *
 * A plain `mailto:` link only works when the visitor has a desktop email app
 * set up. Many people only use Gmail or Outlook in the browser, and for them a
 * `mailto:` click does nothing, so we offer those directly too.
 */
export function EmailLink({
  address,
  subject,
  align = "start",
  className,
  children,
  ...props
}: EmailLinkProps) {
  const [copied, setCopied] = React.useState(false);

  const to = encodeURIComponent(address);
  const su = subject ? encodeURIComponent(subject) : "";
  const options = [
    {
      label: "Gmail",
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}${su ? `&su=${su}` : ""}`,
      external: true,
    },
    {
      label: "Outlook",
      href: `https://outlook.live.com/mail/0/deeplink/compose?to=${to}${su ? `&subject=${su}` : ""}`,
      external: true,
    },
    {
      label: "Email app",
      href: `mailto:${address}${su ? `?subject=${su}` : ""}`,
      external: false,
    },
  ];

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (old browser or no permission): nothing to undo.
    }
  }

  const itemClass =
    "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground";

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button type="button" className={cn("cursor-pointer text-left", className)} {...props}>
          {children}
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={6}
          collisionPadding={16}
          className="z-50 min-w-52 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          <DropdownMenu.Label className="truncate px-3 pt-1.5 pb-1 text-xs text-muted-foreground">
            Write to {address}
          </DropdownMenu.Label>

          {options.map((option) => (
            <DropdownMenu.Item key={option.label} asChild className={itemClass}>
              <a
                href={option.href}
                {...(option.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
                {option.label}
                {option.external ? <span className="sr-only">(opens in a new tab)</span> : null}
              </a>
            </DropdownMenu.Item>
          ))}

          <DropdownMenu.Separator className="my-1 h-px bg-border" />

          <DropdownMenu.Item
            className={itemClass}
            onSelect={(event) => {
              // Keep the menu open so the "Copied" tick is visible.
              event.preventDefault();
              void copyAddress();
            }}
          >
            {copied ? (
              <Check className="size-4 text-primary" aria-hidden="true" />
            ) : (
              <Copy className="size-4 text-muted-foreground" aria-hidden="true" />
            )}
            <span aria-live="polite">{copied ? "Copied!" : "Copy address"}</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
