"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmailLink } from "@/components/ui/email-link";
import { JoinForm } from "@/components/forms/join-form";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const OPEN_EVENT = "syntior:open-join";
/** The shareable address of the open form (see `joinHref`). */
const JOIN_PATH = "/community/join";
/** Older links: /community#join still opens the form. */
const HASH = "#join";

/** Shows `path` in the address bar without a navigation (keeps ?query). */
function showAddress(path: string) {
  if (window.location.pathname === path && !window.location.hash) return;
  window.history.replaceState(window.history.state, "", path + window.location.search);
}

/** Opens the join popup from anywhere on the Community page, optionally with a track chosen. */
export function openJoinDialog(area?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { area } }));
}

/** Button that opens the join popup. */
export function JoinButton({
  children,
  area,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { area?: string }) {
  return (
    <Button
      type="button"
      className={cn("font-brand", className)}
      onClick={() => openJoinDialog(area)}
      {...props}
    >
      {children}
    </Button>
  );
}

/** Is this a "Join community" link: /community/join, or the older /community#join? */
function isJoinLink(anchor: HTMLAnchorElement) {
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  return url.pathname === JOIN_PATH || (url.pathname === "/community" && url.hash === HASH);
}

/**
 * The community application form, in a popup over the Community page.
 *
 * It opens from the page's "Apply" buttons and track cards, and is already
 * open on /community/join, the address to share with students. While it is
 * open the address bar shows /community/join; closing it shows /community.
 * Every "Join community" link elsewhere on the site (footer, menu, chat,
 * CTAs) points to /community/join.
 */
export function JoinDialog({ openOnLoad = false }: { openOnLoad?: boolean }) {
  const [open, setOpen] = useState(openOnLoad);
  const [area, setArea] = useState<string | undefined>();

  useEffect(() => {
    function show(nextArea?: string) {
      setArea(nextArea);
      setOpen(true);
      showAddress(JOIN_PATH);
    }

    function onOpenEvent(event: Event) {
      show((event as CustomEvent<{ area?: string }>).detail?.area);
    }
    function onHashChange() {
      if (window.location.hash === HASH) show();
    }
    // Same-page "/community#join" links (menu, footer, chat) use client-side
    // navigation, which fires no hashchange, so catch the click itself.
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (anchor instanceof HTMLAnchorElement && isJoinLink(anchor)) {
        event.preventDefault();
        show();
      }
    }

    // Arrived from another page via a "/community#join" link.
    if (window.location.hash === HASH) show();

    window.addEventListener(OPEN_EVENT, onOpenEvent);
    window.addEventListener("hashchange", onHashChange);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpenEvent);
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  function onOpenChange(next: boolean) {
    setOpen(next);
    // Back to /community on close, so a refresh does not reopen the popup.
    if (!next) showAddress("/community");
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/50 duration-150 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <Dialog.Content
          onEscapeKeyDown={(event) => {
            // Esc in an open search list (area, skills, AI tools), or in an
            // "Other" box, closes just that, not the whole popup, so nobody
            // loses what they have typed.
            const focused = document.activeElement;
            const openList =
              focused?.getAttribute("role") === "combobox" &&
              focused.getAttribute("aria-expanded") === "true";
            if (openList || focused?.hasAttribute("data-escape-local")) {
              event.preventDefault();
            }
          }}
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-card p-6 shadow-2xl duration-200 sm:p-8 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
          <Dialog.Title className="pr-10 font-brand text-3xl leading-heading font-medium tracking-tight sm:text-4xl">
            Join the community<span className="text-primary">.</span>
          </Dialog.Title>
          <Dialog.Description className="mt-3 font-brand text-base leading-relaxed text-foreground/80 sm:text-lg">
            Tell us a little about yourself and where you want to grow. It takes a couple of
            minutes.
          </Dialog.Description>

          <div className="mt-8">
            {/* Remount per track, so the chosen area is pre-selected. */}
            <JoinForm key={area ?? "none"} defaultArea={area} />
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-border pt-5 font-brand text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              Questions? Email{" "}
              <EmailLink
                address={site.emails.community}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {site.emails.community}
              </EmailLink>
            </p>
            <Link
              href="/community/how-it-works"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
            >
              How the five levels work
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <Dialog.Close asChild>
            <Button variant="ghost" size="icon" className="absolute top-4 right-4">
              <X aria-hidden="true" className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
