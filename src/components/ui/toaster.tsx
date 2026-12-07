"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { Toaster as Sonner } from "sonner";

/**
 * The one place notifications appear: top-right, on every page (public site
 * and /admin). Mounted once in the root layout. Show one with `notify` from
 * "@/lib/notify", never with an inline banner. See DESIGN.md, "Notifications".
 */
export function Toaster() {
  return (
    <Sonner
      position="top-right"
      theme="light"
      closeButton
      visibleToasts={3}
      offset={16}
      mobileOffset={12}
      icons={{
        success: <CircleCheck aria-hidden="true" className="size-5 text-success" />,
        error: <CircleAlert aria-hidden="true" className="size-5 text-destructive" />,
        warning: <TriangleAlert aria-hidden="true" className="size-5 text-warning" />,
        info: <Info aria-hidden="true" className="size-5 text-primary" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "group pointer-events-auto relative flex w-full items-start gap-3 rounded-xl border border-border border-l-4 bg-popover p-4 pr-10 text-popover-foreground shadow-lg sm:w-[22rem]",
          success: "border-l-success",
          error: "border-l-destructive",
          warning: "border-l-warning",
          info: "border-l-primary",
          icon: "mt-0.5 shrink-0",
          content: "flex min-w-0 flex-1 flex-col gap-1",
          title: "text-sm leading-snug font-medium",
          description: "text-sm leading-snug text-muted-foreground",
          closeButton:
            "absolute top-3 right-3 grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none [&_svg]:size-4",
        },
      }}
    />
  );
}
