import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Underlined text link with an arrow, for "see more" next to a section
 * heading or under a hero. Goes to another page; for actions use Button.
 */
export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 border-b-2 border-foreground pb-1 font-brand text-lg font-medium transition-colors hover:border-primary hover:text-primary",
        className,
      )}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
      />
    </Link>
  );
}
